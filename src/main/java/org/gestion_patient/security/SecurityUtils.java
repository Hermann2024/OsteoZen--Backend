package org.gestion_patient.security;

import org.gestion_patient.exception.ResourceNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static AuthDetails currentAuth() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getDetails() == null) {
            throw new ResourceNotFoundException("Utilisateur non authentifié");
        }
        Object details = authentication.getDetails();
        if (details instanceof AuthDetails authDetails) {
            return authDetails;
        }
        if (details instanceof Integer id) {
            return new AuthDetails(id, null);
        }
        if (details instanceof Number number) {
            return new AuthDetails(number.intValue(), null);
        }
        throw new ResourceNotFoundException("Identifiant utilisateur introuvable dans le jeton");
    }

    public static Integer currentUserId() {
        return currentAuth().userId();
    }

    public static Integer currentOrganisationId() {
        return currentAuth().organisationId();
    }

    public static boolean isAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return false;
        }
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> "ADMIN".equals(role) || "ROLE_ADMIN".equals(role));
    }

    public static boolean isCurrentUser(int userId) {
        return currentUserId() == userId || isAdmin();
    }
}
