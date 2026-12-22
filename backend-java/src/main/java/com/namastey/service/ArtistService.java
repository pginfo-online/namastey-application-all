package com.namastey.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.namastey.common.ApiException;
import com.namastey.constants.AppConstants;
import com.namastey.model.Artist;
import com.namastey.model.User;
import com.namastey.repository.ArtistRepository;
import com.namastey.repository.UserRepository;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class ArtistService {
    private final ArtistRepository artistRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;
    private final CloudinaryService cloudinaryService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ArtistService(
        ArtistRepository artistRepository,
        UserRepository userRepository,
        MongoTemplate mongoTemplate,
        CloudinaryService cloudinaryService
    ) {
        this.artistRepository = artistRepository;
        this.userRepository = userRepository;
        this.mongoTemplate = mongoTemplate;
        this.cloudinaryService = cloudinaryService;
    }

    public Map<String, Object> listPublicArtists(String category, String city, String search, int page, int limit) {
        int safePage = Math.max(1, page);
        int safeLimit = Math.min(50, Math.max(1, limit));

        List<Criteria> criteriaList = new ArrayList<>();
        criteriaList.add(Criteria.where("approvalStatus").is("approved"));
        criteriaList.add(Criteria.where("isAvailable").is(true));
        criteriaList.add(Criteria.where("isProfileComplete").is(true));

        if (category != null && !category.isBlank() && !"all".equals(category)) {
            criteriaList.add(Criteria.where("category").is(category.trim()));
        }
        if (city != null && !city.isBlank()) {
            criteriaList.add(Criteria.where("city").regex(Pattern.quote(city.trim()), "i"));
        }
        if (search != null && !search.isBlank()) {
            String rx = Pattern.quote(search.trim());
            criteriaList.add(new Criteria().orOperator(
                Criteria.where("displayName").regex(rx, "i"),
                Criteria.where("specialty").regex(rx, "i"),
                Criteria.where("city").regex(rx, "i"),
                Criteria.where("bio").regex(rx, "i")
            ));
        }

        Criteria combined = new Criteria().andOperator(criteriaList.toArray(new Criteria[0]));
        Query countQuery = new Query(combined);
        long total = mongoTemplate.count(countQuery, Artist.class);

        Query query = new Query(combined)
            .with(Sort.by(Sort.Order.desc("welcomesHosted"), Sort.Order.desc("createdAt")))
            .skip((long) (safePage - 1) * safeLimit)
            .limit(safeLimit);

        List<Artist> artists = mongoTemplate.find(query, Artist.class);
        List<Map<String, Object>> payload = artists.stream().map(this::toPublicArtistMap).toList();

        return Map.of(
            "artists", payload,
            "pagination", Map.of(
                "page", safePage,
                "limit", safeLimit,
                "total", total,
                "pages", (int) Math.ceil((double) total / safeLimit)
            )
        );
    }

    public Map<String, Object> getPublicArtistById(String artistId) {
        Query q = new Query(Criteria.where("_id").is(artistId)
            .and("approvalStatus").is("approved")
            .and("isProfileComplete").is(true));
        Artist artist = mongoTemplate.findOne(q, Artist.class);
        if (artist == null) {
            throw new ApiException(404, "Artist not found.");
        }
        return toPublicArtistMap(artist);
    }

    public Map<String, Object> getMyProfile(String userId) {
        Artist artist = artistRepository.findByUserId(new ObjectId(userId)).orElse(null);
        return artist != null ? toPrivateArtistMap(artist) : null;
    }

    public Map<String, Object> upsertMyProfile(
        String userId,
        String category,
        String displayName,
        String specialty,
        String city,
        String bio,
        Double experienceYears,
        Double basePrice,
        String specialtiesRaw,
        String languagesRaw,
        MultipartFile photo
    ) {
        validateProfileFields(category, displayName, specialty, city, bio, experienceYears, basePrice);

        ObjectId uid = new ObjectId(userId);
        Artist existing = artistRepository.findByUserId(uid).orElse(null);
        boolean hasFile = photo != null && !photo.isEmpty();

        if (!hasFile && (existing == null || existing.getPhoto() == null || existing.getPhoto().getUrl().isBlank())) {
            throw new ApiException(400, "Artist photo is compulsory. Please upload a clear photo.");
        }

        User.PhotoInfo photoInfo = existing != null ? existing.getPhoto() : null;
        if (hasFile) {
            if (existing != null && existing.getPhoto() != null) {
                cloudinaryService.deleteImage(existing.getPhoto().getPublicId());
            }
            photoInfo = cloudinaryService.uploadImage(photo, "namastey/artists");
        }

        List<String> parsedSpecialties = parseStringList(specialtiesRaw);
        List<String> parsedLanguages = parseStringList(languagesRaw);
        if (parsedLanguages.isEmpty()) {
            parsedLanguages = List.of("English", "Hindi");
        }

        boolean isNew = existing == null;
        Artist target = isNew ? new Artist() : existing;
        target.setUserId(uid);
        target.setCategory(category.trim());
        target.setDisplayName(displayName.trim());
        target.setSpecialty(specialty.trim());
        target.setCity(city.trim());
        target.setBio(bio.trim());
        target.setExperienceYears(experienceYears);
        target.setBasePrice(basePrice);
        target.setSpecialties(parsedSpecialties);
        target.setLanguages(parsedLanguages);
        target.setPhoto(photoInfo);
        target.setIsProfileComplete(true);

        Artist saved = artistRepository.save(target);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("artist", toPrivateArtistMap(saved));
        res.put("isNew", isNew);
        return res;
    }

    public Map<String, Object> updateAvailability(String userId, Boolean isAvailable) {
        if (isAvailable == null) {
            throw new ApiException(400, "isAvailable is required.");
        }
        Artist artist = artistRepository.findByUserId(new ObjectId(userId))
            .orElseThrow(() -> new ApiException(404, "Complete your artist profile first."));
        artist.setIsAvailable(isAvailable);
        Artist saved = artistRepository.save(artist);
        return toPrivateArtistMap(saved);
    }

    private void validateProfileFields(
        String category, String displayName, String specialty,
        String city, String bio, Double experienceYears, Double basePrice
    ) {
        if (category == null || !AppConstants.ARTIST_CATEGORY_IDS.contains(category.trim())) {
            throw new ApiException(400, "Please select a valid category");
        }
        if (displayName == null || displayName.trim().length() < 2 || displayName.trim().length() > 60) {
            throw new ApiException(400, "Display name must be between 2 and 60 characters");
        }
        if (specialty == null || specialty.trim().length() < 3 || specialty.trim().length() > 100) {
            throw new ApiException(400, "Specialty must be between 3 and 100 characters");
        }
        if (city == null || city.trim().length() < 2 || city.trim().length() > 60) {
            throw new ApiException(400, "City is required");
        }
        if (bio == null || bio.trim().length() < 10 || bio.trim().length() > 600) {
            throw new ApiException(400, "Bio must be between 10 and 600 characters");
        }
        if (experienceYears == null || experienceYears < 0 || experienceYears > 70) {
            throw new ApiException(400, "Experience must be between 0 and 70 years");
        }
        if (basePrice == null || basePrice < 0) {
            throw new ApiException(400, "Base price must be non-negative");
        }
    }

    private List<String> parseStringList(String raw) {
        if (raw == null || raw.isBlank()) return new ArrayList<>();
        String trimmed = raw.trim();
        if (trimmed.startsWith("[")) {
            try {
                return objectMapper.readValue(trimmed, new TypeReference<List<String>>() {});
            } catch (Exception ignored) {}
        }
        return Arrays.stream(trimmed.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList();
    }

    private Map<String, Object> toPublicArtistMap(Artist a) {
        Map<String, Object> map = toBaseArtistMap(a);
        User u = a.getUserId() != null ? userRepository.findById(a.getUserId().toHexString()).orElse(null) : null;
        if (u != null) {
            map.put("user", Map.of("_id", u.getId(), "id", u.getId(), "name", u.getName()));
        }
        return map;
    }

    private Map<String, Object> toPrivateArtistMap(Artist a) {
        Map<String, Object> map = toBaseArtistMap(a);
        map.put("rejectionReason", a.getRejectionReason());
        User u = a.getUserId() != null ? userRepository.findById(a.getUserId().toHexString()).orElse(null) : null;
        if (u != null) {
            map.put("user", Map.of(
                "_id", u.getId(), "id", u.getId(), "name", u.getName(),
                "email", u.getEmail(), "mobile", u.getMobile(), "role", u.getRole()
            ));
        }
        return map;
    }

    private Map<String, Object> toBaseArtistMap(Artist a) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("_id", a.getId());
        map.put("id", a.getId());
        map.put("category", a.getCategory());
        map.put("displayName", a.getDisplayName());
        map.put("specialty", a.getSpecialty());
        map.put("city", a.getCity());
        map.put("bio", a.getBio());
        map.put("experienceYears", a.getExperienceYears());
        map.put("basePrice", a.getBasePrice());
        map.put("languages", a.getLanguages());
        map.put("specialties", a.getSpecialties());
        map.put("photo", a.getPhoto());
        map.put("isAvailable", a.getIsAvailable());
        map.put("approvalStatus", a.getApprovalStatus());
        map.put("rating", a.getRating());
        map.put("welcomesHosted", a.getWelcomesHosted());
        map.put("isProfileComplete", a.getIsProfileComplete());
        map.put("createdAt", a.getCreatedAt());
        map.put("updatedAt", a.getUpdatedAt());
        return map;
    }
}

