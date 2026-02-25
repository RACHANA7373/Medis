package com.medicare.medicareplus.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeocodingService {

    private static final String NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Converts a human-readable address into latitude/longitude using
     * the free Nominatim (OpenStreetMap) geocoding API.
     *
     * @param address Full address string (e.g. "Koregaon Park, Pune, Maharashtra,
     *                India")
     * @return double[] { latitude, longitude } or null if geocoding fails
     */
    public double[] geocode(String address) {
        if (address == null || address.isBlank()) {
            return null;
        }

        try {
            String encodedAddress = URLEncoder.encode(address, StandardCharsets.UTF_8);
            String url = NOMINATIM_URL + "?q=" + encodedAddress + "&format=json&limit=1";

            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    // Nominatim requires a User-Agent header
                    .header("User-Agent", "MediCarePlus-App/1.0 (healthcare-booking-app)")
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                JsonNode results = objectMapper.readTree(response.body());
                if (results.isArray() && results.size() > 0) {
                    JsonNode first = results.get(0);
                    double lat = first.get("lat").asDouble();
                    double lon = first.get("lon").asDouble();
                    log.info("Geocoded '{}' -> lat={}, lon={}", address, lat, lon);
                    return new double[] { lat, lon };
                } else {
                    log.warn("No geocoding results found for address: {}", address);
                }
            } else {
                log.warn("Nominatim returned HTTP {} for address: {}", response.statusCode(), address);
            }
        } catch (IOException | InterruptedException e) {
            log.error("Geocoding failed for address '{}': {}", address, e.getMessage());
            Thread.currentThread().interrupt();
        }

        return null;
    }
}
