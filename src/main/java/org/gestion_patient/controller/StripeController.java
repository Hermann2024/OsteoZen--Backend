package org.gestion_patient.controller;

import lombok.AllArgsConstructor;
import org.gestion_patient.service.StripeBillingService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = {
        "http://localhost:5173", "http://127.0.0.1:5173",
        "http://localhost:5174", "http://127.0.0.1:5174"
})
@AllArgsConstructor
@RequestMapping("/api/saas/billing")
public class StripeController {

    private final StripeBillingService stripeBillingService;

    @GetMapping("/config")
    public ResponseEntity<Map<String, Object>> config() {
        return ResponseEntity.ok(stripeBillingService.publicConfig());
    }

    @PostMapping("/checkout")
    public ResponseEntity<Map<String, String>> checkout(@RequestBody Map<String, String> body) throws Exception {
        String planCode = body.get("planCode");
        return ResponseEntity.ok(stripeBillingService.createCheckout(planCode));
    }

    @GetMapping("/session")
    public ResponseEntity<Map<String, Object>> session(@RequestParam("session_id") String sessionId) throws Exception {
        return ResponseEntity.ok(stripeBillingService.syncCheckoutSession(sessionId));
    }

    @PostMapping("/portal")
    public ResponseEntity<Map<String, String>> portal() throws Exception {
        return ResponseEntity.ok(stripeBillingService.createBillingPortal());
    }

    @PostMapping(value = "/webhook", consumes = {MediaType.APPLICATION_JSON_VALUE, MediaType.ALL_VALUE})
    public ResponseEntity<Map<String, String>> webhook(
            @RequestBody String payload,
            @RequestHeader(value = "Stripe-Signature", required = false) String signature
    ) {
        stripeBillingService.handleWebhook(payload, signature == null ? "" : signature);
        return ResponseEntity.ok(Map.of("status", "ok"));
    }
}
