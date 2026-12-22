package com.namastey;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.namastey.model.User;
import com.namastey.repository.ArtistRepository;
import com.namastey.repository.BookingRepository;
import com.namastey.repository.UserRepository;
import com.namastey.service.CloudinaryService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class NamasteyBackendTests {

    @LocalServerPort
    private int port;

    @Autowired private UserRepository userRepository;
    @Autowired private ArtistRepository artistRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private CloudinaryService cloudinaryService;

    private final RestTemplate rest = new RestTemplate();
    private final ObjectMapper mapper = new ObjectMapper();

    private String baseUrl;
    private final long ts = System.currentTimeMillis();
    private final String customerEmail = "java_cust_" + ts + "@namastey.com";
    private final String artistEmail = "java_art_" + ts + "@namastey.com";
    private final String adminEmail = "java_adm_" + ts + "@namastey.com";

    private String customerToken;
    private String artistToken;
    private String adminToken;
    private String createdArtistId;
    private String uploadedPublicId;
    private String createdBookingMongoId;
    private final List<String> createdUserIds = new ArrayList<>();

    private static final byte[] TINY_PNG = Base64.getDecoder().decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
    );

    @BeforeAll
    void init() {
        baseUrl = "http://127.0.0.1:" + port + "/api/v1";
    }

    @AfterAll
    void cleanup() {
        if (uploadedPublicId != null && !uploadedPublicId.isBlank()) {
            cloudinaryService.deleteImage(uploadedPublicId);
        }
        if (createdBookingMongoId != null) {
            bookingRepository.deleteById(createdBookingMongoId);
        }
        if (createdArtistId != null) {
            artistRepository.deleteById(createdArtistId);
        }
        for (String uid : createdUserIds) {
            userRepository.deleteById(uid);
        }
    }

    @Test
    @Order(1)
    void healthAndStaticDataEndpointsWork() throws Exception {
        ResponseEntity<String> health = rest.getForEntity(baseUrl + "/health", String.class);
        assertEquals(200, health.getStatusCode().value());
        assertTrue(mapper.readTree(health.getBody()).get("success").asBoolean());

        for (String ep : List.of("/data/cities", "/data/packages", "/data/themes", "/data/addons", "/data/categories")) {
            ResponseEntity<String> r = rest.getForEntity(baseUrl + ep, String.class);
            assertEquals(200, r.getStatusCode().value());
            assertTrue(mapper.readTree(r.getBody()).get("success").asBoolean());
        }
    }

    @Test
    @Order(2)
    void authRegisterLoginAndPrivilegeEscalationCheck() throws Exception {
        // Reject role=admin on /register
        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_JSON);
        Map<String, Object> adminAttempt = Map.of(
            "name", "Hacker", "email", "hack_" + ts + "@namastey.com",
            "mobile", "9876543210", "password", "Password123!", "role", "admin"
        );
        HttpClientErrorException escEx = assertThrows(HttpClientErrorException.class, () ->
            rest.postForEntity(baseUrl + "/auth/register", new HttpEntity<>(adminAttempt, h), String.class)
        );
        assertEquals(400, escEx.getStatusCode().value());

        // Register Customer
        Map<String, Object> custBody = Map.of(
            "name", "Java Customer", "email", customerEmail,
            "mobile", "9876543211", "password", "Password123!"
        );
        ResponseEntity<String> custRes = rest.postForEntity(baseUrl + "/auth/register", new HttpEntity<>(custBody, h), String.class);
        assertEquals(201, custRes.getStatusCode().value());
        JsonNode custJson = mapper.readTree(custRes.getBody());
        assertEquals("customer", custJson.path("data").path("user").path("role").asText());
        assertTrue(custJson.path("data").path("user").path("password").isMissingNode());
        customerToken = custJson.path("data").path("token").asText();
        createdUserIds.add(custJson.path("data").path("user").path("_id").asText());

        // Register Artist
        Map<String, Object> artBody = Map.of(
            "name", "Java Singer", "email", artistEmail,
            "mobile", "9876543212", "password", "Password123!", "role", "artist"
        );
        ResponseEntity<String> artRes = rest.postForEntity(baseUrl + "/auth/register", new HttpEntity<>(artBody, h), String.class);
        assertEquals(201, artRes.getStatusCode().value());
        JsonNode artJson = mapper.readTree(artRes.getBody());
        assertEquals("artist", artJson.path("data").path("user").path("role").asText());
        artistToken = artJson.path("data").path("token").asText();
        createdUserIds.add(artJson.path("data").path("user").path("_id").asText());

        // Create Admin in DB & Login
        User admin = new User();
        admin.setName("Java Admin");
        admin.setEmail(adminEmail);
        admin.setMobile("9876543213");
        admin.setPassword(passwordEncoder.encode("Password123!"));
        admin.setRole("admin");
        admin.setIsActive(true);
        User savedAdmin = userRepository.save(admin);
        createdUserIds.add(savedAdmin.getId());

        ResponseEntity<String> loginRes = rest.postForEntity(
            baseUrl + "/auth/login",
            new HttpEntity<>(Map.of("email", adminEmail, "password", "Password123!"), h),
            String.class
        );
        assertEquals(200, loginRes.getStatusCode().value());
        adminToken = mapper.readTree(loginRes.getBody()).path("data").path("token").asText();
    }

    @Test
    @Order(3)
    void artistOnboardingRbacAndCompulsoryPhoto() throws Exception {
        // Customer blocked -> 403
        HttpHeaders custHeaders = new HttpHeaders();
        custHeaders.setBearerAuth(customerToken);
        HttpClientErrorException rbacEx = assertThrows(HttpClientErrorException.class, () ->
            rest.exchange(baseUrl + "/artists/me/profile", HttpMethod.GET, new HttpEntity<>(custHeaders), String.class)
        );
        assertEquals(403, rbacEx.getStatusCode().value());

        // Missing photo -> 400
        HttpHeaders artHeaders = new HttpHeaders();
        artHeaders.setBearerAuth(artistToken);
        artHeaders.setContentType(MediaType.MULTIPART_FORM_DATA);
        MultiValueMap<String, Object> noPhoto = new LinkedMultiValueMap<>();
        noPhoto.add("category", "singer");
        noPhoto.add("displayName", "Java Live Star");
        noPhoto.add("specialty", "Sufi & Acoustic Vocalist");
        noPhoto.add("city", "Mumbai, IN");
        noPhoto.add("bio", "Soulful live vocalist for grand welcome events.");
        noPhoto.add("experienceYears", "5");
        noPhoto.add("basePrice", "15000");

        HttpClientErrorException noPhotoEx = assertThrows(HttpClientErrorException.class, () ->
            rest.postForEntity(baseUrl + "/artists/me/profile", new HttpEntity<>(noPhoto, artHeaders), String.class)
        );
        assertEquals(400, noPhotoEx.getStatusCode().value());

        // With compulsory photo -> 201
        MultiValueMap<String, Object> withPhoto = new LinkedMultiValueMap<>(noPhoto);
        HttpHeaders fileHeaders = new HttpHeaders();
        fileHeaders.setContentType(MediaType.IMAGE_PNG);
        ByteArrayResource imgRes = new ByteArrayResource(TINY_PNG) {
            @Override
            public String getFilename() { return "artist.png"; }
        };
        withPhoto.add("photo", new HttpEntity<>(imgRes, fileHeaders));

        ResponseEntity<String> createRes = rest.postForEntity(
            baseUrl + "/artists/me/profile", new HttpEntity<>(withPhoto, artHeaders), String.class
        );
        assertEquals(201, createRes.getStatusCode().value());
        JsonNode created = mapper.readTree(createRes.getBody()).path("data").path("artist");
        createdArtistId = created.path("_id").asText();
        uploadedPublicId = created.path("photo").path("publicId").asText();
        assertTrue(created.path("photo").path("url").asText().startsWith("https://"));

        // Public listing shows artist & hides PII
        ResponseEntity<String> pubRes = rest.getForEntity(baseUrl + "/artists?category=singer", String.class);
        assertEquals(200, pubRes.getStatusCode().value());
        JsonNode list = mapper.readTree(pubRes.getBody()).path("data").path("artists");
        JsonNode found = null;
        for (JsonNode item : list) {
            if (createdArtistId.equals(item.path("_id").asText())) {
                found = item;
                break;
            }
        }
        assertNotNull(found);
        assertTrue(found.path("user").path("email").isMissingNode());
    }

    @Test
    @Order(4)
    void bookingLifecycleAndAdminRbacWork() throws Exception {
        HttpHeaders custHeaders = new HttpHeaders();
        custHeaders.setBearerAuth(customerToken);
        custHeaders.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> bookingReq = new LinkedHashMap<>();
        bookingReq.put("fromCity", "Mumbai");
        bookingReq.put("fromArea", "Mumbai Airport Terminal 2");
        bookingReq.put("toCity", "Mumbai");
        bookingReq.put("toArea", "Bandra");
        bookingReq.put("scheduledDate", Instant.now().plus(2, ChronoUnit.DAYS).toString());
        bookingReq.put("scheduledTime", "10:00 AM");
        bookingReq.put("packageId", "namastey-classic");
        bookingReq.put("addonIds", List.of("flowers"));
        bookingReq.put("customerName", "Java Customer");
        bookingReq.put("customerMobile", "9876543211");
        bookingReq.put("customerEmail", customerEmail);

        ResponseEntity<String> createBook = rest.postForEntity(
            baseUrl + "/bookings", new HttpEntity<>(bookingReq, custHeaders), String.class
        );
        assertEquals(201, createBook.getStatusCode().value());
        JsonNode bNode = mapper.readTree(createBook.getBody()).path("data").path("booking");
        createdBookingMongoId = bNode.path("_id").asText();
        assertTrue(bNode.path("bookingId").asText().startsWith("NMS-"));
        assertEquals(798.0, bNode.path("totalAmount").asDouble());

        // Non-admin blocked from /admin/dashboard -> 403
        HttpClientErrorException admBlock = assertThrows(HttpClientErrorException.class, () ->
            rest.exchange(baseUrl + "/admin/dashboard", HttpMethod.GET, new HttpEntity<>(custHeaders), String.class)
        );
        assertEquals(403, admBlock.getStatusCode().value());

        // Admin succeeds -> 200
        HttpHeaders admHeaders = new HttpHeaders();
        admHeaders.setBearerAuth(adminToken);
        ResponseEntity<String> dash = rest.exchange(
            baseUrl + "/admin/dashboard", HttpMethod.GET, new HttpEntity<>(admHeaders), String.class
        );
        assertEquals(200, dash.getStatusCode().value());
        assertTrue(mapper.readTree(dash.getBody()).path("data").path("totalArtists").asInt() >= 1);
    }
}

