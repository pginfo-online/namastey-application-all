package com.namastey.service;

import com.namastey.common.ApiException;
import com.namastey.constants.AppConstants;
import com.namastey.model.Booking;
import com.namastey.model.User;
import com.namastey.repository.BookingRepository;
import com.namastey.repository.UserRepository;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class BookingService {
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;
    private final SequenceGeneratorService sequenceGenerator;

    public BookingService(
        BookingRepository bookingRepository,
        UserRepository userRepository,
        MongoTemplate mongoTemplate,
        SequenceGeneratorService sequenceGenerator
    ) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.mongoTemplate = mongoTemplate;
        this.sequenceGenerator = sequenceGenerator;
    }

    public Booking createBooking(String userId, Map<String, Object> data) {
        String packageId = str(data.get("packageId"));
        Map<String, Object> pkg = AppConstants.GREETING_PACKAGES.stream()
            .filter(p -> packageId.equals(p.get("id")))
            .findFirst()
            .orElseThrow(() -> new ApiException(400, "Invalid package selected."));

        String culturalThemeId = str(data.get("culturalThemeId"));
        Booking.ThemeInfo theme = new Booking.ThemeInfo("", "");
        if (!culturalThemeId.isBlank()) {
            Map<String, Object> foundTheme = AppConstants.CULTURAL_THEMES.stream()
                .filter(t -> culturalThemeId.equals(t.get("id")))
                .findFirst()
                .orElseThrow(() -> new ApiException(400, "Invalid cultural theme selected."));
            theme = new Booking.ThemeInfo(str(foundTheme.get("id")), str(foundTheme.get("name")));
        }

        List<Booking.AddonInfo> resolvedAddons = new ArrayList<>();
        double addonsTotal = 0.0;
        Object rawAddonIds = data.get("addonIds");
        if (rawAddonIds instanceof List<?> list) {
            for (Object item : list) {
                String addonId = String.valueOf(item).trim();
                Map<String, Object> addon = AppConstants.ADDONS.stream()
                    .filter(a -> addonId.equals(a.get("id")))
                    .findFirst()
                    .orElseThrow(() -> new ApiException(400, "Invalid add-on: " + addonId));
                double price = ((Number) addon.get("price")).doubleValue();
                resolvedAddons.add(new Booking.AddonInfo(addonId, str(addon.get("name")), price));
                addonsTotal += price;
            }
        }

        double pkgPrice = ((Number) pkg.get("price")).doubleValue();
        double totalAmount = pkgPrice + addonsTotal;

        long count = bookingRepository.count();
        String bookingCode = sequenceGenerator.nextCode("booking_seq", "NMS", count, bookingRepository::existsByBookingId);

        Booking booking = new Booking();
        booking.setUserId(new ObjectId(userId));
        booking.setBookingId(bookingCode);
        booking.setFromCity(str(data.get("fromCity")));
        booking.setFromArea(str(data.get("fromArea")));
        booking.setPickupAddress(str(data.get("pickupAddress")));
        booking.setToCity(str(data.get("toCity")));
        booking.setToArea(str(data.get("toArea")));
        booking.setDropAddress(str(data.get("dropAddress")));
        booking.setScheduledDate(Instant.parse(str(data.get("scheduledDate"))));
        booking.setScheduledTime(str(data.get("scheduledTime")));
        booking.setPackageInfo(new Booking.PackageInfo(str(pkg.get("id")), str(pkg.get("name")), pkgPrice));
        booking.setCulturalTheme(theme);
        booking.setAddons(resolvedAddons);
        booking.setPackagePrice(pkgPrice);
        booking.setAddonsTotal(addonsTotal);
        booking.setTotalAmount(totalAmount);
        booking.setSpecialInstructions(str(data.get("specialInstructions")));
        booking.setCustomerName(str(data.get("customerName")));
        booking.setCustomerMobile(str(data.get("customerMobile")));
        booking.setCustomerEmail(str(data.get("customerEmail")));
        booking.setCompanyName(str(data.get("companyName")));
        booking.setCity(str(data.get("city")));
        booking.setFlightNumber(str(data.get("flightNumber")));
        Object guestsObj = data.get("numberOfGuests");
        booking.setNumberOfGuests(guestsObj instanceof Number n ? n.intValue() : 1);
        booking.setVipRequirements(str(data.get("vipRequirements")));
        if (data.get("supportingDocuments") instanceof List<?> docs) {
            booking.setSupportingDocuments(docs.stream().map(String::valueOf).toList());
        }
        booking.setStatus("pending");
        booking.setTimeline(new ArrayList<>(List.of(
            new Booking.TimelineEntry("pending", "Booking request submitted successfully.", Instant.now())
        )));

        return bookingRepository.save(booking);
    }

    public List<Booking> getUserBookings(String userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(new ObjectId(userId));
    }

    public List<Map<String, Object>> getAdminAllBookings(String filterStatus) {
        Query q = new Query().with(Sort.by(Sort.Order.desc("createdAt")));
        if (filterStatus != null && !filterStatus.isBlank() && !"all".equals(filterStatus)) {
            q.addCriteria(Criteria.where("status").is(filterStatus));
        }
        return mongoTemplate.find(q, Booking.class).stream().map(this::toPopulatedMap).toList();
    }

    public Map<String, Object> getBookingById(String bookingMongoId, String userId, boolean isAdmin) {
        Booking booking = bookingRepository.findById(bookingMongoId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));

        if (!isAdmin && !booking.getUserId().toHexString().equals(userId)) {
            throw new ApiException(403, "You do not have access to this booking.");
        }
        return toPopulatedMap(booking);
    }

    public Booking sendQuotation(String bookingMongoId, double price, String notes) {
        Booking booking = bookingRepository.findById(bookingMongoId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));

        Booking.QuotationInfo q = new Booking.QuotationInfo();
        q.setPrice(price);
        q.setNotes(notes != null ? notes : "");
        q.setSentAt(Instant.now());
        booking.setQuotation(q);
        booking.setStatus("quotation_sent");

        String comment = (notes != null && !notes.isBlank())
            ? "Quotation sent: ₹" + price + ". Note: " + notes
            : "Quotation prepared & sent: ₹" + price;
        booking.getTimeline().add(new Booking.TimelineEntry("quotation_sent", comment, Instant.now()));
        return bookingRepository.save(booking);
    }

    public Booking acceptQuotation(String bookingMongoId, String userId) {
        Booking booking = bookingRepository.findById(bookingMongoId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));
        if (!booking.getUserId().toHexString().equals(userId)) {
            throw new ApiException(403, "You do not have access to this booking.");
        }
        if (!"quotation_sent".equals(booking.getStatus())) {
            throw new ApiException(400, "Quotation is not in SENT state.");
        }
        booking.getQuotation().setAcceptedAt(Instant.now());
        booking.setStatus("confirmed");
        booking.getTimeline().add(new Booking.TimelineEntry(
            "confirmed", "Quotation accepted by customer. Booking confirmed!", Instant.now()
        ));
        return bookingRepository.save(booking);
    }

    public Booking updateBookingStatus(String bookingMongoId, String status, String comment) {
        if (!AppConstants.VALID_BOOKING_STATUSES.contains(status)) {
            throw new ApiException(400, "Invalid booking status");
        }
        Booking booking = bookingRepository.findById(bookingMongoId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));
        booking.setStatus(status);
        String msg = (comment != null && !comment.isBlank())
            ? comment
            : "Status updated to " + status.replace("_", " ").toUpperCase();
        booking.getTimeline().add(new Booking.TimelineEntry(status, msg, Instant.now()));
        return bookingRepository.save(booking);
    }

    public Booking assignOperationsTeam(String bookingMongoId, String assignedName, String assignedPhone) {
        Booking booking = bookingRepository.findById(bookingMongoId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));
        booking.setOperations(new Booking.OperationsInfo(assignedName, assignedPhone));
        if ("confirmed".equals(booking.getStatus())) {
            booking.setStatus("operations_assigned");
        }
        booking.getTimeline().add(new Booking.TimelineEntry(
            "operations_assigned",
            "Greeter assigned: " + assignedName + " (" + assignedPhone + ")",
            Instant.now()
        ));
        return bookingRepository.save(booking);
    }

    public Booking submitFeedback(String bookingMongoId, String userId, Integer rating, String text, String suggestions, String issues) {
        Booking booking = bookingRepository.findById(bookingMongoId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));
        if (!booking.getUserId().toHexString().equals(userId)) {
            throw new ApiException(403, "You do not have access to this booking.");
        }
        if (!"completed".equals(booking.getStatus())) {
            throw new ApiException(400, "Feedback can only be submitted for completed bookings.");
        }
        Booking.FeedbackInfo fb = new Booking.FeedbackInfo();
        fb.setRating(rating);
        fb.setText(text != null ? text : "");
        fb.setSuggestions(suggestions != null ? suggestions : "");
        fb.setIssues(issues != null ? issues : "");
        fb.setSubmittedAt(Instant.now());
        booking.setFeedback(fb);
        return bookingRepository.save(booking);
    }

    public Booking cancelBooking(String bookingMongoId, String userId, String cancelReason) {
        Booking booking = bookingRepository.findById(bookingMongoId)
            .orElseThrow(() -> new ApiException(404, "Booking not found."));
        if (!booking.getUserId().toHexString().equals(userId)) {
            throw new ApiException(403, "You do not have access to this booking.");
        }
        if ("cancelled".equals(booking.getStatus())) {
            throw new ApiException(400, "Booking is already cancelled.");
        }
        if ("completed".equals(booking.getStatus())) {
            throw new ApiException(400, "Cannot cancel a completed booking.");
        }
        String reason = cancelReason != null ? cancelReason : "";
        booking.setStatus("cancelled");
        booking.setCancelReason(reason);
        booking.setCancelledAt(Instant.now());
        String comment = !reason.isBlank() ? "Cancelled: " + reason : "Cancelled by customer.";
        booking.getTimeline().add(new Booking.TimelineEntry("cancelled", comment, Instant.now()));
        return bookingRepository.save(booking);
    }

    private Map<String, Object> toPopulatedMap(Booking b) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", b.getId());
        m.put("id", b.getId());
        m.put("bookingId", b.getBookingId());
        m.put("fromCity", b.getFromCity());
        m.put("fromArea", b.getFromArea());
        m.put("pickupAddress", b.getPickupAddress());
        m.put("toCity", b.getToCity());
        m.put("toArea", b.getToArea());
        m.put("dropAddress", b.getDropAddress());
        m.put("scheduledDate", b.getScheduledDate());
        m.put("scheduledTime", b.getScheduledTime());
        m.put("package", b.getPackageInfo());
        m.put("culturalTheme", b.getCulturalTheme());
        m.put("addons", b.getAddons());
        m.put("packagePrice", b.getPackagePrice());
        m.put("addonsTotal", b.getAddonsTotal());
        m.put("totalAmount", b.getTotalAmount());
        m.put("customerName", b.getCustomerName());
        m.put("customerMobile", b.getCustomerMobile());
        m.put("customerEmail", b.getCustomerEmail());
        m.put("companyName", b.getCompanyName());
        m.put("city", b.getCity());
        m.put("flightNumber", b.getFlightNumber());
        m.put("numberOfGuests", b.getNumberOfGuests());
        m.put("vipRequirements", b.getVipRequirements());
        m.put("supportingDocuments", b.getSupportingDocuments());
        m.put("quotation", b.getQuotation());
        m.put("operations", b.getOperations());
        m.put("feedback", b.getFeedback());
        m.put("timeline", b.getTimeline());
        m.put("status", b.getStatus());
        m.put("cancelReason", b.getCancelReason());
        m.put("cancelledAt", b.getCancelledAt());
        m.put("specialInstructions", b.getSpecialInstructions());
        m.put("createdAt", b.getCreatedAt());
        m.put("updatedAt", b.getUpdatedAt());

        if (b.getUserId() != null) {
            User u = userRepository.findById(b.getUserId().toHexString()).orElse(null);
            if (u != null) {
                m.put("user", Map.of(
                    "_id", u.getId(), "id", u.getId(), "name", u.getName(),
                    "email", u.getEmail(), "mobile", u.getMobile()
                ));
            }
        }
        return m;
    }

    private String str(Object o) {
        return o != null ? String.valueOf(o).trim() : "";
    }
}

