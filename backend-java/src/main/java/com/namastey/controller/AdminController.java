package com.namastey.controller;

import com.namastey.common.ApiException;
import com.namastey.common.ApiResponse;
import com.namastey.model.User;
import com.namastey.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok("Admin dashboard stats fetched.", adminService.getDashboardStats()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listUsers(
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String isActive,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "50") int limit
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Users fetched.", adminService.listUsers(role, search, isActive, page, limit)));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateUserStatus(
        @PathVariable String id,
        @RequestBody Map<String, Object> body
    ) {
        if (!(body.get("isActive") instanceof Boolean active)) {
            throw new ApiException(400, "isActive boolean is required");
        }
        User updated = adminService.updateUserStatus(id, active);
        return ResponseEntity.ok(ApiResponse.ok("User status updated.", Map.of("user", updated)));
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateUserRole(
        @PathVariable String id,
        @RequestBody Map<String, Object> body,
        @AuthenticationPrincipal User currentUser
    ) {
        Object roleObj = body.get("role");
        if (roleObj == null) {
            throw new ApiException(400, "role is required");
        }
        String currentAdminId = currentUser != null ? currentUser.getId() : null;
        User updated = adminService.updateUserRole(id, String.valueOf(roleObj), currentAdminId);
        return ResponseEntity.ok(ApiResponse.ok("User role updated.", Map.of("user", updated)));
    }

    @GetMapping("/artists")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listArtists(
        @RequestParam(required = false) String approvalStatus,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "50") int limit
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Artists fetched.", adminService.listAllArtists(approvalStatus, category, search, page, limit)));
    }

    @PatchMapping("/artists/{id}/approval")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateArtistApproval(
        @PathVariable String id,
        @RequestBody Map<String, Object> body
    ) {
        Object statusObj = body.get("approvalStatus");
        if (statusObj == null) {
            throw new ApiException(400, "approvalStatus is required");
        }
        String reason = body.get("rejectionReason") != null ? String.valueOf(body.get("rejectionReason")) : "";
        Map<String, Object> artist = adminService.updateArtistApproval(id, String.valueOf(statusObj), reason);
        return ResponseEntity.ok(ApiResponse.ok("Artist approval updated.", Map.of("artist", artist)));
    }

    @PatchMapping("/artists/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateArtistDetails(
        @PathVariable String id,
        @RequestBody Map<String, Object> body
    ) {
        Map<String, Object> artist = adminService.updateArtistDetails(id, body);
        return ResponseEntity.ok(ApiResponse.ok("Artist profile updated.", Map.of("artist", artist)));
    }

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listBookings(
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "50") int limit
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Bookings fetched.", adminService.listAllBookings(status, search, page, limit)));
    }

    @GetMapping("/shows")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listShowBookings(
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "50") int limit
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Show bookings fetched.", adminService.listAllShowBookings(status, search, page, limit)));
    }

    @PatchMapping("/shows/{id}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateShowStatus(
        @PathVariable String id,
        @RequestBody Map<String, Object> body
    ) {
        String st = body.get("status") != null ? String.valueOf(body.get("status")) : null;
        String paySt = body.get("paymentStatus") != null ? String.valueOf(body.get("paymentStatus")) : null;
        if (st == null && paySt == null) {
            throw new ApiException(400, "status or paymentStatus is required");
        }
        return ResponseEntity.ok(ApiResponse.ok("Show status updated.", Map.of("showBooking", adminService.updateShowStatus(id, st, paySt))));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> deleteUser(
        @PathVariable String id,
        @AuthenticationPrincipal User currentUser
    ) {
        String currentAdminId = currentUser != null ? currentUser.getId() : null;
        adminService.deleteUser(id, currentAdminId);
        return ResponseEntity.ok(ApiResponse.ok("User deleted.", Map.of("deletedId", id)));
    }

    @DeleteMapping("/artists/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> deleteArtist(@PathVariable String id) {
        adminService.deleteArtist(id);
        return ResponseEntity.ok(ApiResponse.ok("Artist deleted.", Map.of("deletedId", id)));
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> deleteBooking(@PathVariable String id) {
        adminService.deleteBooking(id);
        return ResponseEntity.ok(ApiResponse.ok("Booking deleted.", Map.of("deletedId", id)));
    }

    @DeleteMapping("/shows/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> deleteShowBooking(@PathVariable String id) {
        adminService.deleteShowBooking(id);
        return ResponseEntity.ok(ApiResponse.ok("Show booking deleted.", Map.of("deletedId", id)));
    }
}
