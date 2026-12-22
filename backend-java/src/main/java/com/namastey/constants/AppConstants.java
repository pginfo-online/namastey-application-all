package com.namastey.constants;

import java.util.List;
import java.util.Map;

public final class AppConstants {
    private AppConstants() {}

    public static final List<String> VALID_ROLES = List.of("customer", "artist", "admin", "super_admin");
    public static final List<String> VALID_BOOKING_STATUSES = List.of(
        "pending", "under_review", "quotation_sent", "quotation_accepted",
        "confirmed", "operations_assigned", "team_on_the_way",
        "in_progress", "completed", "cancelled"
    );

    public static final List<Map<String, Object>> CITIES = List.of(
        Map.of(
            "id", "pune", "name", "Pune", "state", "Maharashtra",
            "areas", List.of(
                Map.of("id", "pune-airport", "name", "Pune Airport (Lohegaon)", "type", "airport"),
                Map.of("id", "pune-station", "name", "Pune Junction Railway Station", "type", "railway"),
                Map.of("id", "pune-swargate", "name", "Swargate Bus Stand", "type", "bus"),
                Map.of("id", "pune-shivajinagar", "name", "Shivajinagar Bus Stand", "type", "bus"),
                Map.of("id", "pune-hinjewadi", "name", "Hinjewadi", "type", "area"),
                Map.of("id", "pune-koregaon", "name", "Koregaon Park", "type", "area"),
                Map.of("id", "pune-kothrud", "name", "Kothrud", "type", "area"),
                Map.of("id", "pune-wakad", "name", "Wakad", "type", "area"),
                Map.of("id", "pune-baner", "name", "Baner", "type", "area"),
                Map.of("id", "pune-viman-nagar", "name", "Viman Nagar", "type", "area")
            )
        ),
        Map.of(
            "id", "mumbai", "name", "Mumbai", "state", "Maharashtra",
            "areas", List.of(
                Map.of("id", "mumbai-airport-t1", "name", "Mumbai Airport Terminal 1", "type", "airport"),
                Map.of("id", "mumbai-airport-t2", "name", "Mumbai Airport Terminal 2", "type", "airport"),
                Map.of("id", "mumbai-andheri", "name", "Andheri", "type", "area"),
                Map.of("id", "mumbai-bandra", "name", "Bandra", "type", "area"),
                Map.of("id", "mumbai-juhu", "name", "Juhu", "type", "area"),
                Map.of("id", "mumbai-powai", "name", "Powai", "type", "area"),
                Map.of("id", "mumbai-colaba", "name", "Colaba", "type", "area")
            )
        ),
        Map.of(
            "id", "solapur", "name", "Solapur", "state", "Maharashtra",
            "areas", List.of(
                Map.of("id", "solapur-airport", "name", "Solapur Airport", "type", "airport"),
                Map.of("id", "solapur-laxmi-peth", "name", "Laxmi Peth", "type", "area"),
                Map.of("id", "solapur-vijapur", "name", "Vijapur Road", "type", "area"),
                Map.of("id", "solapur-akkalkot", "name", "Akkalkot Road", "type", "area")
            )
        ),
        Map.of(
            "id", "delhi", "name", "Delhi", "state", "Delhi",
            "areas", List.of(
                Map.of("id", "delhi-igi-t1", "name", "IGI Airport Terminal 1", "type", "airport"),
                Map.of("id", "delhi-igi-t3", "name", "IGI Airport Terminal 3", "type", "airport"),
                Map.of("id", "delhi-connaught", "name", "Connaught Place", "type", "area"),
                Map.of("id", "delhi-saket", "name", "Saket", "type", "area"),
                Map.of("id", "delhi-karol-bagh", "name", "Karol Bagh", "type", "area"),
                Map.of("id", "delhi-dwarka", "name", "Dwarka", "type", "area"),
                Map.of("id", "delhi-rohini", "name", "Rohini", "type", "area")
            )
        )
    );

    public static final List<Map<String, String>> LOCATION_TYPES = List.of(
        Map.of("id", "airport", "name", "Airport", "icon", "airplane"),
        Map.of("id", "railway", "name", "Railway Station", "icon", "train"),
        Map.of("id", "bus", "name", "Bus Stand", "icon", "bus"),
        Map.of("id", "area", "name", "Area / Address", "icon", "map-pin")
    );

    public static final List<Map<String, Object>> GREETING_PACKAGES = List.of(
        Map.of(
            "id", "namastey-classic",
            "name", "Namastey Classic",
            "description", "A warm, traditional welcome with a placard, genuine smile, and sacred tilak.",
            "price", 499,
            "currency", "INR",
            "includes", List.of("Personalized placard", "Traditional smile greeting", "Sacred tilak"),
            "image", "namastey_classic",
            "popular", true
        ),
        Map.of(
            "id", "celebration-delight",
            "name", "Celebration Delight",
            "description", "Make their arrival a celebration with balloons, flowers, cake, and a photo session.",
            "price", 1499,
            "currency", "INR",
            "includes", List.of("Colorful balloons", "Fresh flower bouquet", "Celebration cake", "Photo session"),
            "image", "celebration_delight",
            "popular", false
        ),
        Map.of(
            "id", "grand-indian-welcome",
            "name", "Grand Indian Welcome",
            "description", "The ultimate royal welcome — garland, aarti, and live shehnai music (if available).",
            "price", 2999,
            "currency", "INR",
            "includes", List.of("Traditional garland", "Sacred aarti ceremony", "Live shehnai (subject to availability)"),
            "image", "grand_indian_welcome",
            "popular", false
        ),
        Map.of(
            "id", "custom-package",
            "name", "Custom Package",
            "description", "Build your own welcome experience. Choose from our curated add-ons.",
            "price", 299,
            "currency", "INR",
            "includes", List.of("Base service fee", "Choose any add-ons below"),
            "image", "custom_package",
            "popular", false
        )
    );

    public static final List<Map<String, Object>> CULTURAL_THEMES = List.of(
        Map.of(
            "id", "indian-traditional",
            "name", "Indian Traditional",
            "description", "Classic Indian welcome with folded hands Namaste, kurta-clad greeters, and sandalwood fragrance.",
            "costumes", "Traditional kurta/saree",
            "gestures", List.of("Namaste with folded hands", "Tilak application", "Aarti with diya"),
            "image", "indian_traditional"
        ),
        Map.of(
            "id", "south-indian-temple",
            "name", "South Indian Temple Welcome",
            "description", "Temple-inspired welcome with brass lamp, kolam art, and carnation garlands.",
            "costumes", "White veshti/silk saree",
            "gestures", List.of("Brass kuthu vilakku lighting", "Flower garland offering", "Sacred ash blessing"),
            "image", "south_indian_temple"
        ),
        Map.of(
            "id", "punjabi-bhangra",
            "name", "Punjabi Bhangra Beat",
            "description", "Energetic Punjabi celebration with dhol beats, bhangra dancers, and lassi welcome drink.",
            "costumes", "Colorful Punjabi attire with turban",
            "gestures", List.of("Dhol beats welcome", "Bhangra dance", "Lassi offering"),
            "image", "punjabi_bhangra"
        ),
        Map.of(
            "id", "marwari-aarti",
            "name", "Marwari Aarti",
            "description", "Rajasthani royal welcome with aarti thali, marigold garlands, and folk music.",
            "costumes", "Rajasthani leheriya/bandhani attire",
            "gestures", List.of("Grand aarti ceremony", "Marigold mala", "Rajasthani folk tune"),
            "image", "marwari_aarti"
        )
    );

    public static final List<Map<String, Object>> ADDONS = List.of(
        Map.of("id", "flowers", "name", "Flowers", "description", "Fresh flower bouquet", "price", 299, "icon", "🌸"),
        Map.of("id", "chocolate-box", "name", "Chocolate Box", "description", "Premium chocolate assortment", "price", 399, "icon", "🍫"),
        Map.of("id", "video-message", "name", "Recorded Video Message", "description", "Professional recorded greeting video", "price", 199, "icon", "🎥"),
        Map.of("id", "live-musician", "name", "Live Musician", "description", "Live instrumental welcome music", "price", 1999, "icon", "🎵"),
        Map.of("id", "red-carpet", "name", "Red Carpet", "description", "VIP red carpet welcome experience", "price", 999, "icon", "🎗️")
    );

    public static final List<Map<String, String>> ARTIST_CATEGORIES = List.of(
        Map.of("id", "singer", "name", "Singer", "subtitle", "Soulful Vocalists"),
        Map.of("id", "music-band", "name", "Music Band", "subtitle", "Live Ensembles"),
        Map.of("id", "dj", "name", "DJ", "subtitle", "Party & Sunset Sets"),
        Map.of("id", "musician", "name", "Musician", "subtitle", "Instrumentalists"),
        Map.of("id", "comedian", "name", "Comedian", "subtitle", "Stand-up & Improv"),
        Map.of("id", "dancer", "name", "Dancer", "subtitle", "Troupes & Classical"),
        Map.of("id", "emcee", "name", "Emcee", "subtitle", "Hosts & Anchors"),
        Map.of("id", "celebrity", "name", "Celebrity", "subtitle", "Star Appearances"),
        Map.of("id", "variety-artist", "name", "Variety Artist", "subtitle", "Unique Acts"),
        Map.of("id", "speaker", "name", "Speaker", "subtitle", "Keynote & Storytellers"),
        Map.of("id", "magician", "name", "Magician", "subtitle", "Illusion & Mentalism"),
        Map.of("id", "devotional", "name", "Devotional", "subtitle", "Bhajan & Aarti")
    );

    public static final List<String> ARTIST_CATEGORY_IDS = ARTIST_CATEGORIES.stream()
        .map(c -> c.get("id"))
        .toList();
}

