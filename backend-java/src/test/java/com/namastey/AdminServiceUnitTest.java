package com.namastey;

import com.namastey.common.ApiException;
import com.namastey.model.Artist;
import com.namastey.model.ShowBooking;
import com.namastey.model.User;
import com.namastey.repository.ArtistRepository;
import com.namastey.repository.BookingRepository;
import com.namastey.repository.ShowBookingRepository;
import com.namastey.repository.UserRepository;
import com.namastey.service.AdminService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.mongodb.core.MongoTemplate;

import java.lang.reflect.Proxy;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import static org.junit.jupiter.api.Assertions.*;

class AdminServiceUnitTest {

    private Map<String, User> users;
    private Map<String, Artist> artists;
    private Map<String, ShowBooking> shows;
    private AdminService adminService;

    @BeforeEach
    void setUp() {
        users = new ConcurrentHashMap<>();
        artists = new ConcurrentHashMap<>();
        shows = new ConcurrentHashMap<>();

        UserRepository userRepo = (UserRepository) Proxy.newProxyInstance(
            UserRepository.class.getClassLoader(),
            new Class[]{UserRepository.class},
            (p, m, a) -> switch (m.getName()) {
                case "findById" -> Optional.ofNullable(users.get(a[0]));
                case "save" -> {
                    User u = (User) a[0];
                    users.put(u.getId(), u);
                    yield u;
                }
                default -> null;
            }
        );

        ArtistRepository artistRepo = (ArtistRepository) Proxy.newProxyInstance(
            ArtistRepository.class.getClassLoader(),
            new Class[]{ArtistRepository.class},
            (p, m, a) -> switch (m.getName()) {
                case "findById" -> Optional.ofNullable(artists.get(a[0]));
                case "save" -> {
                    Artist ar = (Artist) a[0];
                    artists.put(ar.getId(), ar);
                    yield ar;
                }
                default -> null;
            }
        );

        BookingRepository bookingRepo = (BookingRepository) Proxy.newProxyInstance(
            BookingRepository.class.getClassLoader(),
            new Class[]{BookingRepository.class},
            (p, m, a) -> null
        );

        ShowBookingRepository showRepo = (ShowBookingRepository) Proxy.newProxyInstance(
            ShowBookingRepository.class.getClassLoader(),
            new Class[]{ShowBookingRepository.class},
            (p, m, a) -> switch (m.getName()) {
                case "findById" -> Optional.ofNullable(shows.get(a[0]));
                case "save" -> {
                    ShowBooking s = (ShowBooking) a[0];
                    shows.put(s.getId(), s);
                    yield s;
                }
                default -> null;
            }
        );

        adminService = new AdminService(userRepo, artistRepo, bookingRepo, showRepo, (MongoTemplate) null);
    }

    @Test
    void updateShowStatusSupportsCompletedAndPaymentToggle() {
        ShowBooking sb = new ShowBooking();
        sb.setId("s1");
        sb.setStatus("confirmed");
        sb.setPaymentStatus("pending");
        shows.put("s1", sb);

        ShowBooking updated = adminService.updateShowStatus("s1", "completed", "paid");
        assertEquals("completed", updated.getStatus());
        assertEquals("paid", updated.getPaymentStatus());
        assertNotNull(updated.getPaidAt());
    }

    @Test
    void updateArtistDetailsValidatesCategoryAndUpdatesPricing() {
        Artist artist = new Artist();
        artist.setId("a1");
        artist.setCategory("singer");
        artist.setDisplayName("Old Name");
        artist.setBasePrice(10000.0);
        artists.put("a1", artist);

        Map<String, Object> updated = adminService.updateArtistDetails("a1", Map.of(
            "displayName", "New Name",
            "category", "dj",
            "basePrice", 18000,
            "isAvailable", false
        ));
        assertEquals("New Name", updated.get("displayName"));
        assertEquals("dj", updated.get("category"));
        assertEquals(18000.0, updated.get("basePrice"));
        assertEquals(false, updated.get("isAvailable"));

        ApiException badCat = assertThrows(ApiException.class, () ->
            adminService.updateArtistDetails("a1", Map.of("category", "invalid-cat"))
        );
        assertEquals(400, badCat.getStatusCode());
    }

    @Test
    void updateUserRoleBlocksSelfModificationAndUpdatesOthers() {
        User u = new User();
        u.setId("u2");
        u.setRole("customer");
        users.put("u2", u);

        ApiException selfEx = assertThrows(ApiException.class, () ->
            adminService.updateUserRole("admin1", "customer", "admin1")
        );
        assertEquals(400, selfEx.getStatusCode());

        User promoted = adminService.updateUserRole("u2", "artist", "admin1");
        assertEquals("artist", promoted.getRole());
    }
}

