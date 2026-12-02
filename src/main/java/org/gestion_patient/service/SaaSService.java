package org.gestion_patient.service;

import org.gestion_patient.entityDto.OrganisationDto;
import org.gestion_patient.entityDto.SignupRequest;
import org.gestion_patient.entityDto.SubscriptionPlanDto;

import java.util.List;
import java.util.Map;

public interface SaaSService {
    List<SubscriptionPlanDto> listPlans();

    Map<String, String> signup(SignupRequest request) throws Exception;

    OrganisationDto currentOrganisation() throws Exception;

    OrganisationDto changePlan(String planCode) throws Exception;
}
