package com.namastey.controller;

import com.namastey.common.ApiResponse;
import com.namastey.model.User;
import com.namastey.service.ArtistService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/artists")
public class ArtistController {
    private final ArtistService artistService;

    public ArtistController(ArtistService artistService) {
        this.artistService = artistService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> listPublicArtists(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String city,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "20") int limit
    ) {
        Map<String, Object> data = artistService.listPublicArtists(category, city, search, page, limit);
        return ResponseEntity.ok(ApiResponse.ok("Artists fetched.", data));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPublicArtistById(@PathVariable String id) {
        Map<String, Object> artist = artistService.getPublicArtistById(id);
        return ResponseEntity.ok(ApiResponse.ok("Artist fetched.", Map.of("artist", artist)));
    }

    @GetMapping("/me/profile")
    @PreAuthorize("hasRole('ARTIST')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyProfile(@AuthenticationPrincipal User currentUser) {
        Map<String, Object> artist = artistService.getMyProfile(currentUser.getId());
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("artist", artist);
        body.put("isProfileComplete", artist != null && Boolean.TRUE.equals(artist.get("isProfileComplete")));
        return ResponseEntity.ok(ApiResponse.ok("Artist profile fetched.", body));
    }

    @PostMapping("/me/profile")
    @PreAuthorize("hasRole('ARTIST')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> upsertMyProfile(
        @AuthenticationPrincipal User currentUser,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String displayName,
        @RequestParam(required = false) String specialty,
        @RequestParam(required = false) String city,
        @RequestParam(required = false) String bio,
        @RequestParam(required = false) Double experienceYears,
        @RequestParam(required = false) Double basePrice,
        @RequestParam(required = false) String specialties,
        @RequestParam(required = false) String languages,
        @RequestParam(value = "photo", required = false) MultipartFile photo
    ) {
        Map<String, Object> result = artistService.upsertMyProfile(
            currentUser.getId(), category, displayName, specialty, city, bio,
            experienceYears, basePrice, specialties, languages, photo
        );
        boolean isNew = Boolean.TRUE.equals(result.get("isNew"));
        int status = isNew ? 201 : 200;
        String msg = isNew ? "Artist profile created successfully." : "Artist profile updated successfully.";
        return ResponseEntity.status(status).body(
            new ApiResponse<>(status, msg, Map.of("artist", result.get("artist")))
        );
    }

    public static class AvailabilityRequest {
        public Boolean isAvailable;
    }

    @PatchMapping("/me/availability")
    @PreAuthorize("hasRole('ARTIST')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateAvailability(
        @AuthenticationPrincipal User currentUser,
        @RequestBody AvailabilityRequest req
    ) {
        Map<String, Object> artist = artistService.updateAvailability(currentUser.getId(), req.isAvailable);
        return ResponseEntity.ok(ApiResponse.ok("Availability updated.", Map.of("artist", artist)));
    }
}

