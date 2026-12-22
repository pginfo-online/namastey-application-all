package com.namastey.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "users")
public class User {
    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String mobile;

    @JsonIgnore
    private String password;

    private PhotoInfo profilePhoto = new PhotoInfo();
    private String role = "customer";
    private Boolean isActive = true;
    private Boolean isMobileVerified = false;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public static class PhotoInfo {
        private String url = "";
        private String publicId = "";

        public PhotoInfo() {}
        public PhotoInfo(String url, String publicId) {
            this.url = url;
            this.publicId = publicId;
        }
        public String getUrl() { return url; }
        public void setUrl(String url) { this.url = url; }
        public String getPublicId() { return publicId; }
        public void setPublicId(String publicId) { this.publicId = publicId; }
    }

    @JsonProperty("_id")
    public String get_id() { return id; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public PhotoInfo getProfilePhoto() { return profilePhoto; }
    public void setProfilePhoto(PhotoInfo profilePhoto) { this.profilePhoto = profilePhoto; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public Boolean getIsMobileVerified() { return isMobileVerified; }
    public void setIsMobileVerified(Boolean isMobileVerified) { this.isMobileVerified = isMobileVerified; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

