package com.namastey.controller;

import com.namastey.common.ApiResponse;
import com.namastey.constants.AppConstants;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class HealthAndDataController {

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Namastey API is running 🙏",
            "timestamp", Instant.now().toString()
        ));
    }

    @GetMapping("/data/cities")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCities() {
        return ResponseEntity.ok(ApiResponse.ok("Cities fetched.", Map.of("cities", AppConstants.CITIES)));
    }

    @GetMapping("/data/location-types")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLocationTypes() {
        return ResponseEntity.ok(ApiResponse.ok("Location types fetched.", Map.of("locationTypes", AppConstants.LOCATION_TYPES)));
    }

    @GetMapping("/data/packages")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPackages() {
        return ResponseEntity.ok(ApiResponse.ok("Packages fetched.", Map.of("packages", AppConstants.GREETING_PACKAGES)));
    }

    @GetMapping("/data/themes")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getThemes() {
        return ResponseEntity.ok(ApiResponse.ok("Themes fetched.", Map.of("themes", AppConstants.CULTURAL_THEMES)));
    }

    @GetMapping("/data/addons")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAddons() {
        return ResponseEntity.ok(ApiResponse.ok("Add-ons fetched.", Map.of("addons", AppConstants.ADDONS)));
    }

    @GetMapping("/data/categories")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok("Artist categories fetched.", Map.of("categories", AppConstants.ARTIST_CATEGORIES)));
    }
}

