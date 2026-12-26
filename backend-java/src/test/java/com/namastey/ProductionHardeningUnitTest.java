package com.namastey;

import com.namastey.common.GlobalExceptionHandler;
import com.namastey.controller.HealthAndDataController;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class ProductionHardeningUnitTest {

    @Test
    void healthControllerWorksWithoutMongoTemplateInUnitContext() {
        HealthAndDataController controller = new HealthAndDataController(null);
        ResponseEntity<Map<String, Object>> res = controller.health();
        assertEquals(200, res.getStatusCode().value());
        assertEquals(true, res.getBody().get("success"));
        assertEquals("ok", res.getBody().get("status"));
    }

    @Test
    void globalExceptionHandlerHidesInternalMessagesOnUnhandledErrors() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/v1/bookings");
        ResponseEntity<Map<String, Object>> res = handler.handleGeneric(
            new RuntimeException("mongodb+srv://secret_user:secret_pass@cluster/db failed"),
            req
        );
        assertEquals(500, res.getStatusCode().value());
        assertEquals(false, res.getBody().get("success"));
        assertEquals("Internal Server Error", res.getBody().get("message"));
    }

    @Test
    void globalExceptionHandlerReturns404ForNoResourceFound() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/nonexistent");
        ResponseEntity<Map<String, Object>> res = handler.handleNotFound(
            new NoResourceFoundException(HttpMethod.GET, "/nonexistent"),
            req
        );
        assertEquals(404, res.getStatusCode().value());
        assertEquals("Route not found: /nonexistent", res.getBody().get("message"));
    }
}
