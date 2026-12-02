package org.gestion_patient.controller;

import lombok.AllArgsConstructor;
import org.gestion_patient.entityDto.OrganisationDto;
import org.gestion_patient.entityDto.SignupRequest;
import org.gestion_patient.entityDto.SubscriptionPlanDto;
import org.gestion_patient.service.SaaSService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"})
@AllArgsConstructor
@RequestMapping("/api/saas")
public class SaaSController {

    private final SaaSService saaSService;

    @GetMapping("/plans")
    public ResponseEntity<List<SubscriptionPlanDto>> plans() {
        return ResponseEntity.ok(saaSService.listPlans());
    }

    @PostMapping("/signup")
    public ResponseEntity<Map<String, String>> signup(@RequestBody SignupRequest request) throws Exception {
        return new ResponseEntity<>(saaSService.signup(request), HttpStatus.CREATED);
    }

    @GetMapping("/organisation")
    public ResponseEntity<OrganisationDto> currentOrganisation() throws Exception {
        return ResponseEntity.ok(saaSService.currentOrganisation());
    }

    @PutMapping("/organisation/plan/{planCode}")
    public ResponseEntity<OrganisationDto> changePlan(@PathVariable String planCode) throws Exception {
        return ResponseEntity.ok(saaSService.changePlan(planCode));
    }
}
