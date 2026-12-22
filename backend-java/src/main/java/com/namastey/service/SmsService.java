package com.namastey.service;

import com.namastey.common.ApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Service
public class SmsService {
    private static final Logger log = LoggerFactory.getLogger(SmsService.class);
    private static final String DEFAULT_DLT_TEMPLATE =
        "<#> Dear User, Online Go Logistics registration verification code is {otp}. Valid for 5 minutes. Do not share. {appHash}";

    private final boolean smsEnabled;
    private final boolean devMode;
    private final String providerUrl;
    private final String httpMethod;
    private final String apiKey;
    private final String username;
    private final String password;
    private final String senderId;
    private final String templateId;
    private final String peId;
    private final String route;
    private final String appHash;
    private final String messageTemplate;
    private final RestTemplate restTemplate;

    public SmsService(
        boolean smsEnabled,
        boolean devMode,
        String providerUrl,
        String apiKey,
        String senderId,
        String templateId,
        String appHash
    ) {
        this(
            smsEnabled, devMode, providerUrl, "GET", apiKey, "", "",
            senderId, templateId, "", "", appHash, DEFAULT_DLT_TEMPLATE, null
        );
    }

    @Autowired
    public SmsService(
        @Value("${app.sms.enabled:true}") boolean smsEnabled,
        @Value("${app.sms.dev-mode:false}") boolean devMode,
        @Value("${app.sms.provider-url:}") String providerUrl,
        @Value("${app.sms.http-method:GET}") String httpMethod,
        @Value("${app.sms.api-key:}") String apiKey,
        @Value("${app.sms.username:}") String username,
        @Value("${app.sms.password:}") String password,
        @Value("${app.sms.sender-id:OGLGTS}") String senderId,
        @Value("${app.sms.template-id:1777179757711950430}") String templateId,
        @Value("${app.sms.pe-id:}") String peId,
        @Value("${app.sms.route:}") String route,
        @Value("${app.sms.app-hash:AbcdEfgDjr}") String appHash,
        @Value("${app.sms.message-template:" + DEFAULT_DLT_TEMPLATE + "}") String messageTemplate
    ) {
        this(
            smsEnabled, devMode, providerUrl, httpMethod, apiKey, username, password,
            senderId, templateId, peId, route, appHash, messageTemplate, null
        );
    }

    public SmsService(
        boolean smsEnabled,
        boolean devMode,
        String providerUrl,
        String httpMethod,
        String apiKey,
        String username,
        String password,
        String senderId,
        String templateId,
        String peId,
        String route,
        String appHash,
        RestTemplate restTemplate
    ) {
        this(
            smsEnabled, devMode, providerUrl, httpMethod, apiKey, username, password,
            senderId, templateId, peId, route, appHash, DEFAULT_DLT_TEMPLATE, restTemplate
        );
    }

    public SmsService(
        boolean smsEnabled,
        boolean devMode,
        String providerUrl,
        String httpMethod,
        String apiKey,
        String username,
        String password,
        String senderId,
        String templateId,
        String peId,
        String route,
        String appHash,
        String messageTemplate,
        RestTemplate restTemplate
    ) {
        this.smsEnabled = smsEnabled;
        this.devMode = devMode;
        this.providerUrl = safeTrim(providerUrl);
        this.httpMethod = safeTrim(httpMethod).isEmpty() ? "GET" : safeTrim(httpMethod).toUpperCase(Locale.ROOT);
        this.apiKey = safeTrim(apiKey);
        this.username = safeTrim(username);
        this.password = safeTrim(password);
        this.senderId = safeTrim(senderId).isEmpty() ? "OGLGTS" : safeTrim(senderId);
        this.templateId = safeTrim(templateId).isEmpty() ? "1777179757711950430" : safeTrim(templateId);
        this.peId = safeTrim(peId);
        this.route = safeTrim(route);
        this.appHash = safeTrim(appHash).isEmpty() ? "AbcdEfgDjr" : safeTrim(appHash);
        this.messageTemplate = safeTrim(messageTemplate).isEmpty() ? DEFAULT_DLT_TEMPLATE : safeTrim(messageTemplate);
        if (restTemplate != null) {
            this.restTemplate = restTemplate;
        } else {
            SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
            factory.setConnectTimeout(5000);
            factory.setReadTimeout(8000);
            this.restTemplate = new RestTemplate(factory);
        }
    }

    private static String safeTrim(String val) {
        return val == null ? "" : val.trim();
    }

    public boolean isDevMode() {
        return devMode;
    }

    /**
     * Formats the DLT-approved SMS content using {otp} and {appHash}.
     */
    public String formatDltMessage(String otp) {
        return messageTemplate
            .replace("{otp}", otp)
            .replace("{#num#}", otp)
            .replace("{appHash}", appHash)
            .replace("{#alp#}", appHash);
    }

    public URI buildPlaceholderUri(String mobile, String otp, String message) {
        String resolved = providerUrl
            .replace("{apikey}", urlEncode(apiKey))
            .replace("{authkey}", urlEncode(apiKey))
            .replace("{user}", urlEncode(username))
            .replace("{username}", urlEncode(username))
            .replace("{password}", urlEncode(password))
            .replace("{pass}", urlEncode(password))
            .replace("{sender}", urlEncode(senderId))
            .replace("{senderid}", urlEncode(senderId))
            .replace("{templateid}", urlEncode(templateId))
            .replace("{tempid}", urlEncode(templateId))
            .replace("{peid}", urlEncode(peId))
            .replace("{entityid}", urlEncode(peId))
            .replace("{route}", urlEncode(route))
            .replace("{mobile}", urlEncode(mobile))
            .replace("{mobiles}", urlEncode(mobile))
            .replace("{to}", urlEncode(mobile))
            .replace("{otp}", urlEncode(otp))
            .replace("{message}", urlEncode(message))
            .replace("{msg}", urlEncode(message))
            .replace("{sms}", urlEncode(message));
        return URI.create(resolved);
    }

    private static String urlEncode(String val) {
        return URLEncoder.encode(val == null ? "" : val, StandardCharsets.UTF_8);
    }

    public void sendOtpSms(String mobile, String otp) {
        String message = formatDltMessage(otp);
        boolean hasCredentials = !apiKey.isEmpty() || (!username.isEmpty() && !password.isEmpty());

        if (!smsEnabled || providerUrl.isEmpty() || !hasCredentials) {
            if (devMode) {
                log.info("[SMS-DEV] To: +91{} | Header: {} | TemplateId: {} | Message: {}",
                    mobile, senderId, templateId, message);
                return;
            }
            throw new ApiException(
                503,
                "Real SMS gateway is not configured. Set SMS_PROVIDER_URL and SMS_API_KEY (or SMS_USERNAME & SMS_PASSWORD) in .env."
            );
        }

        try {
            ResponseEntity<String> res;
            String lowerUrl = providerUrl.toLowerCase(Locale.ROOT);

            if (providerUrl.contains("{mobile}") || providerUrl.contains("{mobiles}") || providerUrl.contains("{to}") || providerUrl.contains("{otp}")) {
                URI targetUri = buildPlaceholderUri(mobile, otp, message);
                res = restTemplate.getForEntity(targetUri, String.class);
            } else if (lowerUrl.contains("smsstatuswithid.aspx")) {
                // DreamzTechnology / SMSIdea ASPX HTTP API:
                // ?mobile=<username>&pass=<password>&senderid=<senderId>&to=<recipient>&msg=<message>&templateid=<templateId>
                UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(providerUrl)
                    .queryParam("mobile", username)
                    .queryParam("pass", !password.isEmpty() ? password : apiKey)
                    .queryParam("senderid", senderId)
                    .queryParam("to", mobile)
                    .queryParam("msg", message)
                    .queryParam("templateid", templateId);
                if (!apiKey.isEmpty()) {
                    builder.queryParam("key", apiKey);
                }
                if (!peId.isEmpty()) {
                    builder.queryParam("peid", peId);
                }
                URI targetUri = builder.build().encode().toUri();
                res = restTemplate.getForEntity(targetUri, String.class);
            } else if ("POST".equals(httpMethod)) {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                if (!apiKey.isEmpty()) {
                    headers.set("authorization", apiKey);
                    headers.set("x-api-key", apiKey);
                    headers.set("authkey", apiKey);
                }

                Map<String, Object> body = new LinkedHashMap<>();
                if (!username.isEmpty()) body.put("user", username);
                if (!password.isEmpty()) body.put("password", password);
                if (!apiKey.isEmpty()) body.put("apikey", apiKey);
                body.put("senderid", senderId);
                body.put("sender", senderId);
                body.put("templateid", templateId);
                body.put("tempid", templateId);
                if (!peId.isEmpty()) {
                    body.put("peid", peId);
                    body.put("entityid", peId);
                }
                if (!route.isEmpty()) {
                    body.put("route", route);
                }
                body.put("mobiles", mobile);
                body.put("mobile", mobile);
                body.put("sms", message);
                body.put("message", message);

                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
                res = restTemplate.postForEntity(providerUrl, entity, String.class);
            } else {
                // Standard STPL / Indian Bulk SMS HTTP GET endpoint
                UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(providerUrl);
                if (!username.isEmpty()) builder.queryParam("user", username);
                if (!password.isEmpty()) builder.queryParam("password", password);
                if (!apiKey.isEmpty()) builder.queryParam("apikey", apiKey);
                builder.queryParam("senderid", senderId);
                builder.queryParam("mobiles", mobile);
                builder.queryParam("sms", message);
                builder.queryParam("tempid", templateId);
                if (!peId.isEmpty()) builder.queryParam("peid", peId);
                if (!route.isEmpty()) builder.queryParam("route", route);

                URI targetUri = builder.build().encode().toUri();
                res = restTemplate.getForEntity(targetUri, String.class);
            }

            String responseBody = res.getBody() == null ? "" : res.getBody();
            if (!res.getStatusCode().is2xxSuccessful()) {
                log.error("[SMS] Gateway HTTP {} for +91{}: {}", res.getStatusCode(), mobile, responseBody);
                throw new ApiException(502, "SMS gateway rejected the request.");
            }

            String lower = responseBody.toLowerCase(Locale.ROOT);
            if (lower.contains("\"status\":\"error\"") || lower.contains("\"status\":false")
                || lower.startsWith("error") || lower.contains("invalid api")
                || lower.contains("invalid user") || lower.contains("authentication failed")) {
                log.error("[SMS] Gateway returned error payload for +91{}: {}", mobile, responseBody);
                throw new ApiException(502, "SMS gateway error: " + responseBody);
            }

            log.info("[SMS] Real OTP dispatched to +91{} via TemplateId {} | Gateway response: {}",
                mobile, templateId, responseBody);
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            // Avoid logging full request URLs which may contain SMS gateway credentials in query params.
            log.error("[SMS] Gateway error for +91{}: {}", mobile, ex.getClass().getSimpleName());
            if (!devMode) {
                throw new ApiException(502, "Unable to send OTP SMS right now. Please try again.");
            }
        }
    }
}
