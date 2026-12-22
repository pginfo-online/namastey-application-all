package com.namastey.controller;

import com.namastey.common.ApiException;
import com.namastey.common.ApiResponse;
import com.namastey.model.Artist;
import com.namastey.model.ShowBooking;
import com.namastey.model.User;
import com.namastey.repository.ArtistRepository;
import com.namastey.repository.ShowBookingRepository;
import com.namastey.service.SequenceGeneratorService;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/shows")
public class ShowBookingController {
    private static final List<String> VALID_PAYMENT_METHODS = List.of("upi", "card", "netbanking", "pay_at_venue");
    private static final List<String> VALID_ARTIST_SHOW_STATUSES = List.of("confirmed", "completed", "cancelled");
    private final ShowBookingRepository showBookingRepository;
    private final ArtistRepository artistRepository;
    private final SequenceGeneratorService sequenceGenerator;

    public ShowBookingController(
        ShowBookingRepository showBookingRepository,
        ArtistRepository artistRepository,
        SequenceGeneratorService sequenceGenerator
    ) {
        this.showBookingRepository = showBookingRepository;
        this.artistRepository = artistRepository;
        this.sequenceGenerator = sequenceGenerator;
    }

    @PostMapping("/book")
    public ResponseEntity<ApiResponse<Map<String, Object>>> bookShow(
        @AuthenticationPrincipal User currentUser,
        @RequestBody Map<String, Object> body
    ) {
        String artistName = requireStr(body, "artistName", "Artist name is required");
        String category = requireStr(body, "category", "Category is required");
        String city = requireStr(body, "city", "City is required");
        String venue = requireStr(body, "venue", "Venue is required");
        String eventDate = requireStr(body, "eventDate", "Event date is required");
        String eventTime = requireStr(body, "eventTime", "Event time is required");
        String eventType = requireStr(body, "eventType", "Event type is required");
        String customerName = requireStr(body, "customerName", "Customer name is required");
        String customerMobile = requireStr(body, "customerMobile", "Customer mobile is required");
        String customerEmail = requireStr(body, "customerEmail", "Customer email is required");
        String paymentMethod = requireStr(body, "paymentMethod", "Payment method is required").toLowerCase();

        if (!VALID_PAYMENT_METHODS.contains(paymentMethod)) {
            throw new ApiException(400, "Invalid payment method");
        }

        double artistFee = body.get("artistFee") instanceof Number n ? n.doubleValue() : 15000.0;
        if (artistFee < 0) throw new ApiException(400, "Artist fee cannot be negative");
        double platformFee = Math.round(artistFee * 0.05);
        double totalAmount = artistFee + platformFee;

        long count = showBookingRepository.count();
        String bookingCode = sequenceGenerator.nextCode("show_booking_seq", "SHW", count, showBookingRepository::existsByBookingCode);
        String txnId = "pay_at_venue".equals(paymentMethod)
            ? "PAY-VENUE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase()
            : "TXN-NAM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        ShowBooking sb = new ShowBooking();
        sb.setUserId(new ObjectId(currentUser.getId()));
        sb.setBookingCode(bookingCode);
        sb.setArtistId(body.get("artistId") != null ? String.valueOf(body.get("artistId")) : "");
        sb.setArtistName(artistName);
        sb.setCategory(category);
        sb.setCity(city);
        sb.setVenue(venue);
        sb.setEventDate(eventDate);
        sb.setEventTime(eventTime);
        sb.setEventType(eventType);
        sb.setDurationHours(body.get("durationHours") instanceof Number d ? d.intValue() : 2);
        sb.setGuestCount(body.get("guestCount") instanceof Number g ? g.intValue() : 50);
        sb.setCustomerName(customerName);
        sb.setCustomerMobile(customerMobile);
        sb.setCustomerEmail(customerEmail);
        sb.setNotes(body.get("notes") != null ? String.valueOf(body.get("notes")).trim() : "");
        sb.setArtistFee(artistFee);
        sb.setPlatformFee(platformFee);
        sb.setTotalAmount(totalAmount);
        sb.setPaymentMethod(paymentMethod);
        sb.setPaymentStatus("pay_at_venue".equals(paymentMethod) ? "pending" : "paid");
        sb.setTransactionId(txnId);
        sb.setPaidAt("pay_at_venue".equals(paymentMethod) ? null : Instant.now());
        sb.setStatus("confirmed");

        ShowBooking saved = showBookingRepository.save(sb);
        return ResponseEntity.status(201).body(
            ApiResponse.created("Artist show booked & payment processed!", Map.of("showBooking", saved))
        );
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyShows(@AuthenticationPrincipal User currentUser) {
        List<ShowBooking> shows = showBookingRepository.findByUserIdOrderByCreatedAtDesc(new ObjectId(currentUser.getId()));
        return ResponseEntity.ok(ApiResponse.ok("Show bookings fetched.", Map.of("shows", shows)));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Map<String, Object>>> cancelShow(
        @PathVariable String id,
        @AuthenticationPrincipal User currentUser
    ) {
        ShowBooking sb = showBookingRepository.findById(id)
            .orElseThrow(() -> new ApiException(404, "Show booking not found."));
        if (!sb.getUserId().toHexString().equals(currentUser.getId())) {
            throw new ApiException(403, "You do not have access to this show booking.");
        }
        sb.setStatus("cancelled");
        ShowBooking saved = showBookingRepository.save(sb);
        return ResponseEntity.ok(ApiResponse.ok("Show booking cancelled.", Map.of("showBooking", saved)));
    }

    @GetMapping("/artist/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getArtistShows(@AuthenticationPrincipal User currentUser) {
        Artist artist = artistRepository.findByUserId(new ObjectId(currentUser.getId())).orElse(null);
        if (artist == null) {
            return ResponseEntity.ok(ApiResponse.ok("No artist profile found.", Map.of("shows", List.of())));
        }
        Map<String, ShowBooking> merged = new java.util.LinkedHashMap<>();
        for (ShowBooking sb : showBookingRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId())) {
            merged.put(sb.getId(), sb);
        }
        if (artist.getDisplayName() != null && !artist.getDisplayName().isBlank()) {
            for (ShowBooking sb : showBookingRepository.findByArtistNameIgnoreCaseOrderByCreatedAtDesc(artist.getDisplayName().trim())) {
                merged.putIfAbsent(sb.getId(), sb);
            }
        }
        return ResponseEntity.ok(ApiResponse.ok("Artist shows fetched.", Map.of("shows", merged.values())));
    }

    @PatchMapping("/{id}/artist-status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateShowByArtist(
        @PathVariable String id,
        @AuthenticationPrincipal User currentUser,
        @RequestBody Map<String, Object> body
    ) {
        String status = requireStr(body, "status", "status is required").toLowerCase();
        if (!VALID_ARTIST_SHOW_STATUSES.contains(status)) {
            throw new ApiException(400, "Invalid status. Must be confirmed, completed, or cancelled.");
        }
        ShowBooking sb = showBookingRepository.findById(id)
            .orElseThrow(() -> new ApiException(404, "Show booking not found."));
        Artist artist = artistRepository.findByUserId(new ObjectId(currentUser.getId()))
            .orElseThrow(() -> new ApiException(403, "Artist profile required."));
        boolean ownsById = sb.getArtistId() != null && sb.getArtistId().equals(artist.getId());
        boolean ownsByName = sb.getArtistName() != null && artist.getDisplayName() != null
            && sb.getArtistName().equalsIgnoreCase(artist.getDisplayName().trim());
        if (!ownsById && !ownsByName) {
            throw new ApiException(403, "You do not have access to this show booking.");
        }
        sb.setStatus(status);
        ShowBooking saved = showBookingRepository.save(sb);
        return ResponseEntity.ok(ApiResponse.ok("Show status updated.", Map.of("showBooking", saved)));
    }

    private String requireStr(Map<String, Object> body, String key, String msg) {
        Object v = body.get(key);
        if (v == null || String.valueOf(v).trim().isEmpty()) {
            throw new ApiException(400, msg);
        }
        return String.valueOf(v).trim();
    }
}

