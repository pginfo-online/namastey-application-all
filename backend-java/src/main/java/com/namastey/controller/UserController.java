package com.namastey.controller;

import com.namastey.common.ApiException;
import com.namastey.common.ApiResponse;
import com.namastey.model.User;
import com.namastey.repository.UserRepository;
import com.namastey.service.CloudinaryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    public UserController(UserRepository userRepository, CloudinaryService cloudinaryService) {
        this.userRepository = userRepository;
        this.cloudinaryService = cloudinaryService;
    }

    public static class UpdateProfileRequest {
        @Size(min = 2, max = 50, message = "Name must be between 2 and 50 characters")
        public String name;

        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number")
        public String mobile;
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateProfile(
        @AuthenticationPrincipal User currentUser,
        @Valid @RequestBody UpdateProfileRequest req
    ) {
        if ((req.name == null || req.name.isBlank()) && (req.mobile == null || req.mobile.isBlank())) {
            throw new ApiException(400, "At least one field is required to update");
        }

        User user = userRepository.findById(currentUser.getId())
            .orElseThrow(() -> new ApiException(404, "User not found."));

        if (req.name != null && !req.name.isBlank()) {
            user.setName(req.name.trim());
        }
        if (req.mobile != null && !req.mobile.isBlank()) {
            user.setMobile(req.mobile.trim());
        }

        User updated = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully.", Map.of("user", updated)));
    }

    @PostMapping("/profile-photo")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateProfilePhoto(
        @AuthenticationPrincipal User currentUser,
        @RequestParam(value = "photo", required = false) MultipartFile photo
    ) {
        User user = userRepository.findById(currentUser.getId())
            .orElseThrow(() -> new ApiException(404, "User not found."));

        if (user.getProfilePhoto() != null && user.getProfilePhoto().getPublicId() != null) {
            cloudinaryService.deleteImage(user.getProfilePhoto().getPublicId());
        }

        User.PhotoInfo uploaded = cloudinaryService.uploadImage(photo, "namastey/profiles");
        user.setProfilePhoto(uploaded);
        User updated = userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok("Profile photo updated successfully.", Map.of("user", updated)));
    }
}

