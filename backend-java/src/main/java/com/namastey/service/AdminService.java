package com.namastey.service;

import com.namastey.common.ApiException;
import com.namastey.constants.AppConstants;
import com.namastey.model.Artist;
import com.namastey.model.Booking;
import com.namastey.model.ShowBooking;
import com.namastey.model.User;
import com.namastey.repository.ArtistRepository;
import com.namastey.repository.BookingRepository;
import com.namastey.repository.ShowBookingRepository;
import com.namastey.repository.UserRepository;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final ArtistRepository artistRepository;
    private final BookingRepository bookingRepository;
    private final ShowBookingRepository showBookingRepository;
    private final MongoTemplate mongoTemplate;

    public AdminService(
        UserRepository userRepository,
        ArtistRepository artistRepository,
        BookingRepository bookingRepository,
        ShowBookingRepository showBookingRepository,
        MongoTemplate mongoTemplate
    ) {
        this.userRepository = userRepository;
        this.artistRepository = artistRepository;
        this.bookingRepository = bookingRepository;
        this.showBookingRepository = showBookingRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public Map<String, Object> getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalCustomers = userRepository.countByRole("customer");
        long totalAdmins = userRepository.countByRole("admin") + userRepository.countByRole("super_admin");
        long verifiedMobileUsers = mongoTemplate.count(
            new Query(Criteria.where("isMobileVerified").is(true)), User.class
        );

        long totalArtists = artistRepository.count();
        long pendingArtists = artistRepository.countByApprovalStatus("pending");
        long approvedArtists = artistRepository.countByApprovalStatus("approved");
        long rejectedArtists = artistRepository.countByApprovalStatus("rejected");

        List<Booking> allBookings = bookingRepository.findAll();
        List<ShowBooking> allShows = showBookingRepository.findAll();

        long totalBookings = allBookings.size();
        long pendingBookings = allBookings.stream().filter(b -> "pending".equals(b.getStatus())).count();
        long confirmedBookings = allBookings.stream()
            .filter(b -> List.of("confirmed", "operations_assigned", "team_on_the_way", "in_progress").contains(b.getStatus()))
            .count();
        long completedBookings = allBookings.stream().filter(b -> "completed".equals(b.getStatus())).count();

        long totalShows = allShows.size();
        long confirmedShows = allShows.stream().filter(s -> "confirmed".equals(s.getStatus())).count();
        long completedShows = allShows.stream().filter(s -> "completed".equals(s.getStatus())).count();
        long cancelledShows = allShows.stream().filter(s -> "cancelled".equals(s.getStatus())).count();
        long paidShowsCount = allShows.stream()
            .filter(s -> !"cancelled".equals(s.getStatus()) && "paid".equals(s.getPaymentStatus()))
            .count();
        long pendingPaymentShowsCount = allShows.stream()
            .filter(s -> !"cancelled".equals(s.getStatus()) && "pending".equals(s.getPaymentStatus()))
            .count();

        double bookingRevenue = allBookings.stream()
            .filter(b -> !"cancelled".equals(b.getStatus()))
            .mapToDouble(b -> b.getTotalAmount() != null ? b.getTotalAmount() : 0.0)
            .sum();
        double showRevenue = allShows.stream()
            .filter(s -> !"cancelled".equals(s.getStatus()))
            .mapToDouble(s -> s.getTotalAmount() != null ? s.getTotalAmount() : 0.0)
            .sum();

        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        for (Artist a : artistRepository.findAll()) {
            String cat = a.getCategory() != null ? a.getCategory() : "other";
            categoryCounts.put(cat, categoryCounts.getOrDefault(cat, 0L) + 1L);
        }

        Map<String, Long> cityCounts = new LinkedHashMap<>();
        for (Booking b : allBookings) {
            String city = b.getToCity() != null && !b.getToCity().isBlank() ? b.getToCity() : b.getFromCity();
            if (city != null && !city.isBlank()) {
                cityCounts.put(city, cityCounts.getOrDefault(city, 0L) + 1L);
            }
        }
        for (ShowBooking s : allShows) {
            if (s.getCity() != null && !s.getCity().isBlank()) {
                cityCounts.put(s.getCity(), cityCounts.getOrDefault(s.getCity(), 0L) + 1L);
            }
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalCustomers", totalCustomers);
        stats.put("totalAdmins", totalAdmins);
        stats.put("verifiedMobileUsers", verifiedMobileUsers);
        stats.put("totalArtists", totalArtists);
        stats.put("pendingArtists", pendingArtists);
        stats.put("approvedArtists", approvedArtists);
        stats.put("rejectedArtists", rejectedArtists);
        stats.put("totalBookings", totalBookings);
        stats.put("pendingBookings", pendingBookings);
        stats.put("confirmedBookings", confirmedBookings);
        stats.put("completedBookings", completedBookings);
        stats.put("totalShows", totalShows);
        stats.put("confirmedShows", confirmedShows);
        stats.put("completedShows", completedShows);
        stats.put("cancelledShows", cancelledShows);
        stats.put("paidShowsCount", paidShowsCount);
        stats.put("pendingPaymentShowsCount", pendingPaymentShowsCount);
        stats.put("bookingRevenue", bookingRevenue);
        stats.put("showRevenue", showRevenue);
        stats.put("totalRevenue", bookingRevenue + showRevenue);
        stats.put("categoryCounts", categoryCounts);
        stats.put("cityCounts", cityCounts);
        return stats;
    }

    public Map<String, Object> listUsers(String role, String search, String isActive, int page, int limit) {
        int safePage = Math.max(1, page);
        int safeLimit = Math.min(100, Math.max(1, limit));

        List<Criteria> criteria = new ArrayList<>();
        if (role != null && !role.isBlank()) criteria.add(Criteria.where("role").is(role.trim()));
        if (isActive != null && !isActive.isBlank()) {
            criteria.add(Criteria.where("isActive").is(Boolean.parseBoolean(isActive)));
        }
        if (search != null && !search.isBlank()) {
            String rx = Pattern.quote(search.trim());
            criteria.add(new Criteria().orOperator(
                Criteria.where("name").regex(rx, "i"),
                Criteria.where("email").regex(rx, "i"),
                Criteria.where("mobile").regex(rx, "i")
            ));
        }

        Query countQ = new Query();
        Query listQ = new Query();
        if (!criteria.isEmpty()) {
            Criteria combined = new Criteria().andOperator(criteria.toArray(new Criteria[0]));
            countQ.addCriteria(combined);
            listQ.addCriteria(combined);
        }
        long total = mongoTemplate.count(countQ, User.class);

        listQ.with(Sort.by(Sort.Order.desc("createdAt")))
            .skip((long) (safePage - 1) * safeLimit)
            .limit(safeLimit);

        List<User> users = mongoTemplate.find(listQ, User.class);
        return Map.of(
            "users", users,
            "pagination", Map.of(
                "page", safePage, "limit", safeLimit, "total", total,
                "pages", (int) Math.ceil((double) total / safeLimit)
            )
        );
    }

    public User updateUserStatus(String userId, boolean isActive) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(404, "User not found."));
        user.setIsActive(isActive);
        return userRepository.save(user);
    }

    public User updateUserRole(String userId, String role, String currentAdminId) {
        if (!List.of("customer", "artist", "admin").contains(role)) {
            throw new ApiException(400, "Invalid role. Must be customer, artist, or admin.");
        }
        if (currentAdminId != null && currentAdminId.equals(userId)) {
            throw new ApiException(400, "You cannot change your own admin role.");
        }
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(404, "User not found."));
        user.setRole(role);
        return userRepository.save(user);
    }

    public Map<String, Object> listAllArtists(String approvalStatus, String category, String search, int page, int limit) {
        int safePage = Math.max(1, page);
        int safeLimit = Math.min(100, Math.max(1, limit));

        List<Criteria> criteria = new ArrayList<>();
        if (approvalStatus != null && !approvalStatus.isBlank()) {
            criteria.add(Criteria.where("approvalStatus").is(approvalStatus.trim()));
        }
        if (category != null && !category.isBlank()) {
            criteria.add(Criteria.where("category").is(category.trim()));
        }
        if (search != null && !search.isBlank()) {
            String rx = Pattern.quote(search.trim());
            criteria.add(new Criteria().orOperator(
                Criteria.where("displayName").regex(rx, "i"),
                Criteria.where("specialty").regex(rx, "i"),
                Criteria.where("city").regex(rx, "i"),
                Criteria.where("category").regex(rx, "i")
            ));
        }

        Query countQ = new Query();
        Query listQ = new Query();
        if (!criteria.isEmpty()) {
            Criteria combined = new Criteria().andOperator(criteria.toArray(new Criteria[0]));
            countQ.addCriteria(combined);
            listQ.addCriteria(combined);
        }
        long total = mongoTemplate.count(countQ, Artist.class);

        listQ.with(Sort.by(Sort.Order.desc("createdAt")))
            .skip((long) (safePage - 1) * safeLimit)
            .limit(safeLimit);

        List<Map<String, Object>> artists = mongoTemplate.find(listQ, Artist.class).stream()
            .map(this::toAdminArtistMap)
            .toList();

        return Map.of(
            "artists", artists,
            "pagination", Map.of(
                "page", safePage, "limit", safeLimit, "total", total,
                "pages", (int) Math.ceil((double) total / safeLimit)
            )
        );
    }

    public Map<String, Object> updateArtistApproval(String artistId, String approvalStatus, String rejectionReason) {
        if (!List.of("pending", "approved", "rejected").contains(approvalStatus)) {
            throw new ApiException(400, "Invalid approvalStatus");
        }
        Artist artist = artistRepository.findById(artistId)
            .orElseThrow(() -> new ApiException(404, "Artist not found."));
        artist.setApprovalStatus(approvalStatus);
        artist.setRejectionReason(rejectionReason != null ? rejectionReason : "");
        Artist saved = artistRepository.save(artist);
        return toAdminArtistMap(saved);
    }

    public Map<String, Object> updateArtistDetails(String artistId, Map<String, Object> updates) {
        Artist artist = artistRepository.findById(artistId)
            .orElseThrow(() -> new ApiException(404, "Artist not found."));

        if (updates.get("displayName") != null && !String.valueOf(updates.get("displayName")).isBlank()) {
            artist.setDisplayName(String.valueOf(updates.get("displayName")).trim());
        }
        if (updates.get("specialty") != null && !String.valueOf(updates.get("specialty")).isBlank()) {
            artist.setSpecialty(String.valueOf(updates.get("specialty")).trim());
        }
        if (updates.get("city") != null && !String.valueOf(updates.get("city")).isBlank()) {
            artist.setCity(String.valueOf(updates.get("city")).trim());
        }
        if (updates.get("category") != null) {
            String cat = String.valueOf(updates.get("category")).trim();
            if (!AppConstants.ARTIST_CATEGORY_IDS.contains(cat)) {
                throw new ApiException(400, "Invalid artist category");
            }
            artist.setCategory(cat);
        }
        if (updates.get("basePrice") instanceof Number price) {
            if (price.doubleValue() < 0) throw new ApiException(400, "Base price cannot be negative");
            artist.setBasePrice(price.doubleValue());
        }
        if (updates.get("experienceYears") instanceof Number exp) {
            artist.setExperienceYears(Math.max(0.0, exp.doubleValue()));
        }
        if (updates.get("rating") instanceof Number rating) {
            double r = Math.min(5.0, Math.max(1.0, rating.doubleValue()));
            artist.setRating(r);
        }
        if (updates.get("welcomesHosted") instanceof Number hosted) {
            artist.setWelcomesHosted(Math.max(0, hosted.intValue()));
        }
        if (updates.get("isAvailable") instanceof Boolean avail) {
            artist.setIsAvailable(avail);
        }

        Artist saved = artistRepository.save(artist);
        return toAdminArtistMap(saved);
    }

    public Map<String, Object> listAllBookings(String status, String search, int page, int limit) {
        int safePage = Math.max(1, page);
        int safeLimit = Math.min(100, Math.max(1, limit));

        List<Criteria> criteria = new ArrayList<>();
        if (status != null && !status.isBlank()) {
            criteria.add(Criteria.where("status").is(status.trim()));
        }
        if (search != null && !search.isBlank()) {
            String rx = Pattern.quote(search.trim());
            criteria.add(new Criteria().orOperator(
                Criteria.where("bookingId").regex(rx, "i"),
                Criteria.where("customerName").regex(rx, "i"),
                Criteria.where("customerMobile").regex(rx, "i"),
                Criteria.where("fromCity").regex(rx, "i"),
                Criteria.where("toCity").regex(rx, "i")
            ));
        }

        Query countQ = new Query();
        Query listQ = new Query();
        if (!criteria.isEmpty()) {
            Criteria combined = new Criteria().andOperator(criteria.toArray(new Criteria[0]));
            countQ.addCriteria(combined);
            listQ.addCriteria(combined);
        }
        long total = mongoTemplate.count(countQ, Booking.class);
        listQ.with(Sort.by(Sort.Order.desc("createdAt")))
            .skip((long) (safePage - 1) * safeLimit)
            .limit(safeLimit);

        List<Booking> bookings = mongoTemplate.find(listQ, Booking.class);
        return Map.of(
            "bookings", bookings,
            "pagination", Map.of(
                "page", safePage, "limit", safeLimit, "total", total,
                "pages", (int) Math.ceil((double) total / safeLimit)
            )
        );
    }

    public Map<String, Object> listAllShowBookings(String status, String search, int page, int limit) {
        int safePage = Math.max(1, page);
        int safeLimit = Math.min(100, Math.max(1, limit));

        List<Criteria> criteria = new ArrayList<>();
        if (status != null && !status.isBlank()) {
            criteria.add(Criteria.where("status").is(status.trim()));
        }
        if (search != null && !search.isBlank()) {
            String rx = Pattern.quote(search.trim());
            criteria.add(new Criteria().orOperator(
                Criteria.where("bookingCode").regex(rx, "i"),
                Criteria.where("artistName").regex(rx, "i"),
                Criteria.where("customerName").regex(rx, "i"),
                Criteria.where("customerMobile").regex(rx, "i"),
                Criteria.where("city").regex(rx, "i"),
                Criteria.where("eventType").regex(rx, "i")
            ));
        }

        Query countQ = new Query();
        Query listQ = new Query();
        if (!criteria.isEmpty()) {
            Criteria combined = new Criteria().andOperator(criteria.toArray(new Criteria[0]));
            countQ.addCriteria(combined);
            listQ.addCriteria(combined);
        }
        long total = mongoTemplate.count(countQ, ShowBooking.class);
        listQ.with(Sort.by(Sort.Order.desc("createdAt")))
            .skip((long) (safePage - 1) * safeLimit)
            .limit(safeLimit);

        List<ShowBooking> shows = mongoTemplate.find(listQ, ShowBooking.class);
        return Map.of(
            "shows", shows,
            "pagination", Map.of(
                "page", safePage, "limit", safeLimit, "total", total,
                "pages", (int) Math.ceil((double) total / safeLimit)
            )
        );
    }

    public ShowBooking updateShowStatus(String showId, String status, String paymentStatus) {
        ShowBooking sb = showBookingRepository.findById(showId)
            .orElseThrow(() -> new ApiException(404, "Show booking not found."));

        if (status != null && !status.isBlank()) {
            if (!List.of("confirmed", "completed", "cancelled").contains(status)) {
                throw new ApiException(400, "Invalid show status. Must be confirmed, completed, or cancelled.");
            }
            sb.setStatus(status);
        }

        if (paymentStatus != null && !paymentStatus.isBlank()) {
            if (!List.of("paid", "pending").contains(paymentStatus)) {
                throw new ApiException(400, "Invalid paymentStatus. Must be paid or pending.");
            }
            sb.setPaymentStatus(paymentStatus);
            if ("paid".equals(paymentStatus) && sb.getPaidAt() == null) {
                sb.setPaidAt(java.time.Instant.now());
            }
        }

        return showBookingRepository.save(sb);
    }

    public void deleteUser(String userId, String currentAdminId) {
        if (currentAdminId != null && currentAdminId.equals(userId)) {
            throw new ApiException(400, "You cannot delete your own admin account.");
        }
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(404, "User not found."));
        if (ObjectId.isValid(userId)) {
            mongoTemplate.remove(new Query(Criteria.where("userId").is(new ObjectId(userId))), Artist.class);
        }
        userRepository.delete(user);
    }

    public void deleteArtist(String artistId) {
        Artist artist = artistRepository.findById(artistId)
            .orElseThrow(() -> new ApiException(404, "Artist not found."));
        artistRepository.delete(artist);
    }

    public void deleteBooking(String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));
        bookingRepository.delete(booking);
    }

    public void deleteShowBooking(String showId) {
        ShowBooking sb = showBookingRepository.findById(showId)
            .orElseThrow(() -> new ApiException(404, "Show booking not found."));
        showBookingRepository.delete(sb);
    }

    private Map<String, Object> toAdminArtistMap(Artist a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", a.getId());
        m.put("id", a.getId());
        m.put("category", a.getCategory());
        m.put("displayName", a.getDisplayName());
        m.put("specialty", a.getSpecialty());
        m.put("city", a.getCity());
        m.put("bio", a.getBio());
        m.put("experienceYears", a.getExperienceYears());
        m.put("basePrice", a.getBasePrice());
        m.put("languages", a.getLanguages());
        m.put("specialties", a.getSpecialties());
        m.put("photo", a.getPhoto());
        m.put("isAvailable", a.getIsAvailable());
        m.put("approvalStatus", a.getApprovalStatus());
        m.put("rejectionReason", a.getRejectionReason());
        m.put("rating", a.getRating());
        m.put("welcomesHosted", a.getWelcomesHosted());
        m.put("isProfileComplete", a.getIsProfileComplete());
        m.put("createdAt", a.getCreatedAt());
        m.put("updatedAt", a.getUpdatedAt());

        if (a.getUserId() != null) {
            User u = userRepository.findById(a.getUserId().toHexString()).orElse(null);
            if (u != null) {
                Map<String, Object> userMap = new LinkedHashMap<>();
                userMap.put("_id", u.getId());
                userMap.put("id", u.getId());
                userMap.put("name", u.getName());
                userMap.put("email", u.getEmail());
                userMap.put("mobile", u.getMobile());
                userMap.put("isActive", u.getIsActive());
                userMap.put("isMobileVerified", Boolean.TRUE.equals(u.getIsMobileVerified()));
                m.put("user", userMap);
            }
        }
        return m;
    }
}
