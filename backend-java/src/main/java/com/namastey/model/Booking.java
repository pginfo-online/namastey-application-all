package com.namastey.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "bookings")
@CompoundIndex(name = "user_created_idx", def = "{'user': 1, 'createdAt': -1}")
public class Booking {
    @Id
    private String id;

    @Field("user")
    @JsonIgnore
    private ObjectId userId;

    @Indexed(unique = true)
    private String bookingId;

    private String fromCity;
    private String fromArea;
    private String pickupAddress = "";
    private String toCity;
    private String toArea;
    private String dropAddress = "";

    private Instant scheduledDate;
    private String scheduledTime;

    @Field("package")
    private PackageInfo packageInfo;
    private ThemeInfo culturalTheme = new ThemeInfo();
    private List<AddonInfo> addons = new ArrayList<>();

    private Double packagePrice;
    private Double addonsTotal = 0.0;
    private Double totalAmount;

    private String customerName;
    private String customerMobile;
    private String customerEmail;
    private String companyName = "";
    private String city = "";

    private String flightNumber = "";
    private Integer numberOfGuests = 1;
    private String vipRequirements = "";
    private List<String> supportingDocuments = new ArrayList<>();

    private QuotationInfo quotation = new QuotationInfo();
    private OperationsInfo operations = new OperationsInfo();
    private FeedbackInfo feedback;
    private List<TimelineEntry> timeline = new ArrayList<>();

    @Indexed
    private String status = "pending";
    private String cancelReason = "";
    private Instant cancelledAt;
    private String specialInstructions = "";

    @CreatedDate
    private Instant createdAt;
    @LastModifiedDate
    private Instant updatedAt;

    public static class PackageInfo {
        private String id;
        private String name;
        private Double price;
        public PackageInfo() {}
        public PackageInfo(String id, String name, Double price) {
            this.id = id; this.name = name; this.price = price;
        }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }
    }

    public static class ThemeInfo {
        private String id = "";
        private String name = "";
        public ThemeInfo() {}
        public ThemeInfo(String id, String name) { this.id = id; this.name = name; }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    public static class AddonInfo {
        private String id;
        private String name;
        private Double price;
        public AddonInfo() {}
        public AddonInfo(String id, String name, Double price) {
            this.id = id; this.name = name; this.price = price;
        }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }
    }

    public static class QuotationInfo {
        private Double price = 0.0;
        private String notes = "";
        private Instant sentAt;
        private Instant acceptedAt;
        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public Instant getSentAt() { return sentAt; }
        public void setSentAt(Instant sentAt) { this.sentAt = sentAt; }
        public Instant getAcceptedAt() { return acceptedAt; }
        public void setAcceptedAt(Instant acceptedAt) { this.acceptedAt = acceptedAt; }
    }

    public static class OperationsInfo {
        private String assignedName = "";
        private String assignedPhone = "";
        public OperationsInfo() {}
        public OperationsInfo(String assignedName, String assignedPhone) {
            this.assignedName = assignedName; this.assignedPhone = assignedPhone;
        }
        public String getAssignedName() { return assignedName; }
        public void setAssignedName(String assignedName) { this.assignedName = assignedName; }
        public String getAssignedPhone() { return assignedPhone; }
        public void setAssignedPhone(String assignedPhone) { this.assignedPhone = assignedPhone; }
    }

    public static class FeedbackInfo {
        private Integer rating;
        private String text = "";
        private String suggestions = "";
        private String issues = "";
        private Instant submittedAt;
        public Integer getRating() { return rating; }
        public void setRating(Integer rating) { this.rating = rating; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public String getSuggestions() { return suggestions; }
        public void setSuggestions(String suggestions) { this.suggestions = suggestions; }
        public String getIssues() { return issues; }
        public void setIssues(String issues) { this.issues = issues; }
        public Instant getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    }

    public static class TimelineEntry {
        private String status;
        private String comment = "";
        private Instant timestamp = Instant.now();
        public TimelineEntry() {}
        public TimelineEntry(String status, String comment, Instant timestamp) {
            this.status = status; this.comment = comment; this.timestamp = timestamp;
        }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getComment() { return comment; }
        public void setComment(String comment) { this.comment = comment; }
        public Instant getTimestamp() { return timestamp; }
        public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
    }

    @JsonProperty("_id")
    public String get_id() { return id; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public ObjectId getUserId() { return userId; }
    public void setUserId(ObjectId userId) { this.userId = userId; }
    public String getBookingId() { return bookingId; }
    public void setBookingId(String bookingId) { this.bookingId = bookingId; }
    public String getFromCity() { return fromCity; }
    public void setFromCity(String fromCity) { this.fromCity = fromCity; }
    public String getFromArea() { return fromArea; }
    public void setFromArea(String fromArea) { this.fromArea = fromArea; }
    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }
    public String getToCity() { return toCity; }
    public void setToCity(String toCity) { this.toCity = toCity; }
    public String getToArea() { return toArea; }
    public void setToArea(String toArea) { this.toArea = toArea; }
    public String getDropAddress() { return dropAddress; }
    public void setDropAddress(String dropAddress) { this.dropAddress = dropAddress; }
    public Instant getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(Instant scheduledDate) { this.scheduledDate = scheduledDate; }
    public String getScheduledTime() { return scheduledTime; }
    public void setScheduledTime(String scheduledTime) { this.scheduledTime = scheduledTime; }
    @JsonProperty("package")
    public PackageInfo getPackageInfo() { return packageInfo; }
    public void setPackageInfo(PackageInfo packageInfo) { this.packageInfo = packageInfo; }
    public ThemeInfo getCulturalTheme() { return culturalTheme; }
    public void setCulturalTheme(ThemeInfo culturalTheme) { this.culturalTheme = culturalTheme; }
    public List<AddonInfo> getAddons() { return addons; }
    public void setAddons(List<AddonInfo> addons) { this.addons = addons; }
    public Double getPackagePrice() { return packagePrice; }
    public void setPackagePrice(Double packagePrice) { this.packagePrice = packagePrice; }
    public Double getAddonsTotal() { return addonsTotal; }
    public void setAddonsTotal(Double addonsTotal) { this.addonsTotal = addonsTotal; }
    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerMobile() { return customerMobile; }
    public void setCustomerMobile(String customerMobile) { this.customerMobile = customerMobile; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }
    public Integer getNumberOfGuests() { return numberOfGuests; }
    public void setNumberOfGuests(Integer numberOfGuests) { this.numberOfGuests = numberOfGuests; }
    public String getVipRequirements() { return vipRequirements; }
    public void setVipRequirements(String vipRequirements) { this.vipRequirements = vipRequirements; }
    public List<String> getSupportingDocuments() { return supportingDocuments; }
    public void setSupportingDocuments(List<String> supportingDocuments) { this.supportingDocuments = supportingDocuments; }
    public QuotationInfo getQuotation() { return quotation; }
    public void setQuotation(QuotationInfo quotation) { this.quotation = quotation; }
    public OperationsInfo getOperations() { return operations; }
    public void setOperations(OperationsInfo operations) { this.operations = operations; }
    public FeedbackInfo getFeedback() { return feedback; }
    public void setFeedback(FeedbackInfo feedback) { this.feedback = feedback; }
    public List<TimelineEntry> getTimeline() { return timeline; }
    public void setTimeline(List<TimelineEntry> timeline) { this.timeline = timeline; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCancelReason() { return cancelReason; }
    public void setCancelReason(String cancelReason) { this.cancelReason = cancelReason; }
    public Instant getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(Instant cancelledAt) { this.cancelledAt = cancelledAt; }
    public String getSpecialInstructions() { return specialInstructions; }
    public void setSpecialInstructions(String specialInstructions) { this.specialInstructions = specialInstructions; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

