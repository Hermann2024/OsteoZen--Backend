package org.gestion_patient.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .header("error-message", ex.getMessage() == null ? "Ressource introuvable" : ex.getMessage())
                .body(Map.of(
                        "error", "not_found",
                        "message", ex.getMessage() == null ? "Ressource introuvable" : ex.getMessage()
                ));
    }

    @ExceptionHandler(RessourceAlreadyexistsException.class)
    public ResponseEntity<Map<String, String>> handleConflict(RessourceAlreadyexistsException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .header("error-message", ex.getMessage() == null ? "Ressource déjà existante" : ex.getMessage())
                .body(Map.of(
                        "error", "conflict",
                        "message", ex.getMessage() == null ? "Ressource déjà existante" : ex.getMessage()
                ));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .header("error-message", ex.getMessage() == null ? "Requête invalide" : ex.getMessage())
                .body(Map.of(
                        "error", "bad_request",
                        "message", ex.getMessage() == null ? "Requête invalide" : ex.getMessage()
                ));
    }
}
