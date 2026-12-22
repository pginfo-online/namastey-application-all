package com.namastey.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.Transformation;
import com.cloudinary.utils.ObjectUtils;
import com.namastey.common.ApiException;
import com.namastey.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Service
public class CloudinaryService {
    private static final List<String> ALLOWED_TYPES = List.of(
        "image/jpeg", "image/png", "image/webp", "image/jpg"
    );

    private final Cloudinary cloudinary;
    private final boolean configured;

    public CloudinaryService(
        @Value("${app.cloudinary.cloud-name}") String cloudName,
        @Value("${app.cloudinary.api-key}") String apiKey,
        @Value("${app.cloudinary.api-secret}") String apiSecret
    ) {
        this.configured = cloudName != null && !cloudName.isBlank()
            && apiKey != null && !apiKey.isBlank()
            && apiSecret != null && !apiSecret.isBlank();
        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
            "cloud_name", cloudName,
            "api_key", apiKey,
            "api_secret", apiSecret,
            "secure", true
        ));
    }

    public User.PhotoInfo uploadImage(MultipartFile file, String folder) {
        if (!configured) {
            throw new ApiException(503, "Image upload service is not configured.");
        }
        if (file == null || file.isEmpty()) {
            throw new ApiException(400, "Please upload an image file.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new ApiException(400, "Only JPEG, PNG, and WebP images are allowed.");
        }
        if (file.getSize() > 5L * 1024 * 1024) {
            throw new ApiException(400, "File size cannot exceed 5 MB.");
        }

        try {
            Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "folder", folder,
                "resource_type", "image",
                "transformation", new Transformation()
                    .width(500).height(500).crop("fill").gravity("face")
                    .chain().quality("auto").fetchFormat("auto")
            ));
            return new User.PhotoInfo(
                String.valueOf(result.get("secure_url")),
                String.valueOf(result.get("public_id"))
            );
        } catch (IOException ex) {
            throw new ApiException(500, "Image upload failed.");
        }
    }

    public void deleteImage(String publicId) {
        if (publicId == null || publicId.isBlank()) return;
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (Exception ignored) {
        }
    }
}

