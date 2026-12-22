package com.namastey.controller;

import com.namastey.common.ApiResponse;
import com.namastey.constants.AppConstants;
import org.bson.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class HealthAndDataController {
    private static final Logger log = LoggerFactory.getLogger(HealthAndDataController.class);
    private final MongoTemplate mongoTemplate;

    public HealthAndDataController(@Autowired(required = false) MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> body = new LinkedHashMap<>();
        if (mongoTemplate != null) {
            try {
                mongoTemplate.getDb().runCommand(new Document("ping", 1));
                body.put("success", true);
                body.put("status", "ok");
                body.put("database", "connected");
                body.put("message", "Namastey API is running 🙏");
                body.put("timestamp", Instant.now().toString());
                return ResponseEntity.ok(body);
            } catch (Exception ex) {
                log.error("MongoDB health check failed: {}", ex.getMessage());
                body.put("success", false);
                body.put("status", "degraded");
                body.put("database", "disconnected");
                body.put("message", "Database connectivity check failed");
                body.put("timestamp", Instant.now().toString());
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(body);
            }
        }
        body.put("success", true);
        body.put("status", "ok");
        body.put("message", "Namastey API is running 🙏");
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.ok(body);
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

