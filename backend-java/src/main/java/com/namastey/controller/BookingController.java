package com.namastey.controller;

import com.namastey.common.ApiException;
import com.namastey.common.ApiResponse;
import com.namastey.model.Booking;
import com.namastey.model.User;
import com.namastey.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/bookings")
public class BookingController {
    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> createBooking(
        @AuthenticationPrincipal User currentUser,
        @RequestBody Map<String, Object> body
    ) {
        validateRequired(body, "fromCity", "From city is required");
        validateRequired(body, "fromArea", "From area is required");
        validateRequired(body, "toCity", "To city is required");
        validateRequired(body, "toArea", "To area is required");
        validateRequired(body, "scheduledDate", "Scheduled date is required");
        validateRequired(body, "scheduledTime", "Scheduled time is required");
        validateRequired(body, "packageId", "Package is required");
        validateRequired(body, "customerName", "Name is required");
        validateRequired(body, "customerMobile", "Mobile number is required");
        validateRequired(body, "customerEmail", "Email is required");

        try {
            Instant dt = Instant.parse(String.valueOf(body.get("scheduledDate")));
            if (!dt.isAfter(Instant.now())) {
                throw new ApiException(400, "Scheduled date must be in the future");
            }
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(400, "Invalid scheduledDate ISO format");
        }

        Booking booking = bookingService.createBooking(currentUser.getId(), body);
        return ResponseEntity.status(201).body(
            ApiResponse.created("Booking request submitted! Our team will send a quotation shortly.", Map.of("booking", booking))
        );
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyBookings(@AuthenticationPrincipal User currentUser) {
        List<Booking> bookings = bookingService.getUserBookings(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Bookings fetched.", Map.of("bookings", bookings)));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminAllBookings(
        @RequestParam(required = false) String status
    ) {
        List<Map<String, Object>> bookings = bookingService.getAdminAllBookings(status);
        return ResponseEntity.ok(ApiResponse.ok("Admin bookings fetched.", Map.of("bookings", bookings)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBookingDetail(
        @PathVariable String id,
        @AuthenticationPrincipal User currentUser
    ) {
        boolean isAdmin = "admin".equals(currentUser.getRole()) || "super_admin".equals(currentUser.getRole());
        Map<String, Object> booking = bookingService.getBookingById(id, currentUser.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok("Booking fetched.", Map.of("booking", booking)));
    }

    @PutMapping("/{id}/quotation")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendQuotation(
        @PathVariable String id,
        @RequestBody Map<String, Object> body
    ) {
        Object priceObj = body.get("price");
        if (!(priceObj instanceof Number n) || n.doubleValue() <= 0) {
            throw new ApiException(400, "Quotation price must be positive");
        }
        String notes = body.get("notes") != null ? String.valueOf(body.get("notes")) : "";
        Booking booking = bookingService.sendQuotation(id, n.doubleValue(), notes);
        return ResponseEntity.ok(ApiResponse.ok("Quotation sent to customer.", Map.of("booking", booking)));
    }

    @PutMapping("/{id}/accept-quotation")
    public ResponseEntity<ApiResponse<Map<String, Object>>> acceptQuotation(
        @PathVariable String id,
        @AuthenticationPrincipal User currentUser
    ) {
        Booking booking = bookingService.acceptQuotation(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Quotation accepted! Booking confirmed.", Map.of("booking", booking)));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateBookingStatus(
        @PathVariable String id,
        @RequestBody Map<String, Object> body
    ) {
        validateRequired(body, "status", "Status is required");
        String comment = body.get("comment") != null ? String.valueOf(body.get("comment")) : "";
        Booking booking = bookingService.updateBookingStatus(id, String.valueOf(body.get("status")), comment);
        return ResponseEntity.ok(ApiResponse.ok("Booking status updated.", Map.of("booking", booking)));
    }

    @PutMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> assignOperationsTeam(
        @PathVariable String id,
        @RequestBody Map<String, Object> body
    ) {
        validateRequired(body, "assignedName", "Operations staff name is required");
        validateRequired(body, "assignedPhone", "Operations staff phone is required");
        Booking booking = bookingService.assignOperationsTeam(
            id, String.valueOf(body.get("assignedName")), String.valueOf(body.get("assignedPhone"))
        );
        return ResponseEntity.ok(ApiResponse.ok("Operations team assigned.", Map.of("booking", booking)));
    }

    @PutMapping("/{id}/feedback")
    public ResponseEntity<ApiResponse<Map<String, Object>>> submitFeedback(
        @PathVariable String id,
        @AuthenticationPrincipal User currentUser,
        @RequestBody Map<String, Object> body
    ) {
        Object ratingObj = body.get("rating");
        if (!(ratingObj instanceof Number r) || r.intValue() < 1 || r.intValue() > 5) {
            throw new ApiException(400, "Rating must be between 1 and 5");
        }
        Booking booking = bookingService.submitFeedback(
            id,
            currentUser.getId(),
            r.intValue(),
            body.get("text") != null ? String.valueOf(body.get("text")) : "",
            body.get("suggestions") != null ? String.valueOf(body.get("suggestions")) : "",
            body.get("issues") != null ? String.valueOf(body.get("issues")) : ""
        );
        return ResponseEntity.ok(ApiResponse.ok("Thank you for your feedback!", Map.of("booking", booking)));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Map<String, Object>>> cancelBooking(
        @PathVariable String id,
        @AuthenticationPrincipal User currentUser,
        @RequestBody(required = false) Map<String, Object> body
    ) {
        String reason = body != null && body.get("cancelReason") != null
            ? String.valueOf(body.get("cancelReason"))
            : "";
        Booking booking = bookingService.cancelBooking(id, currentUser.getId(), reason);
        return ResponseEntity.ok(ApiResponse.ok("Booking cancelled.", Map.of("booking", booking)));
    }

    private void validateRequired(Map<String, Object> body, String key, String msg) {
        Object val = body.get(key);
        if (val == null || String.valueOf(val).trim().isEmpty()) {
            throw new ApiException(400, msg);
        }
    }
}

