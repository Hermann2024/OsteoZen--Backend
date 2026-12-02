package org.gestion_patient.service;

import lombok.AllArgsConstructor;
import org.gestion_patient.entity.AppUser;
import org.gestion_patient.entity.NoteTemplate;
import org.gestion_patient.entityDto.NoteTemplateDto;
import org.gestion_patient.exception.ResourceNotFoundException;
import org.gestion_patient.repository.AppUserRepository;
import org.gestion_patient.repository.NoteTemplateRepository;
import org.gestion_patient.security.SecurityUtils;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@AllArgsConstructor
public class NoteTemplateService {

    private static final int MAX_TEMPLATES = 30;

    private final NoteTemplateRepository noteTemplateRepository;
    private final AppUserRepository appUserRepository;

    public List<NoteTemplateDto> listMine() {
        int userId = SecurityUtils.currentUserId();
        return noteTemplateRepository.findByAppUserIdAppUserOrderByTitreAsc(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public NoteTemplateDto create(NoteTemplateDto dto) {
        int userId = SecurityUtils.currentUserId();
        if (noteTemplateRepository.countByAppUserIdAppUser(userId) >= MAX_TEMPLATES) {
            throw new IllegalArgumentException("Limite de " + MAX_TEMPLATES + " modèles atteinte");
        }
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        NoteTemplate entity = new NoteTemplate();
        entity.setAppUser(user);
        entity.setTitre(sanitizeTitre(dto.getTitre()));
        entity.setContenu(sanitizeContenu(dto.getContenu()));
        entity.setCreatedAt(Instant.now());
        return toDto(noteTemplateRepository.save(entity));
    }

    public NoteTemplateDto update(int id, NoteTemplateDto dto) {
        NoteTemplate entity = requireOwned(id);
        if (dto.getTitre() != null) {
            entity.setTitre(sanitizeTitre(dto.getTitre()));
        }
        if (dto.getContenu() != null) {
            entity.setContenu(sanitizeContenu(dto.getContenu()));
        }
        return toDto(noteTemplateRepository.save(entity));
    }

    public void delete(int id) {
        NoteTemplate entity = requireOwned(id);
        noteTemplateRepository.delete(entity);
    }

    private NoteTemplate requireOwned(int id) {
        NoteTemplate entity = noteTemplateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Modèle introuvable"));
        if (entity.getAppUser().getIdAppUser() != SecurityUtils.currentUserId() && !SecurityUtils.isAdmin()) {
            throw new ResourceNotFoundException("Accès non autorisé à ce modèle");
        }
        return entity;
    }

    private NoteTemplateDto toDto(NoteTemplate entity) {
        return new NoteTemplateDto(entity.getIdNoteTemplate(), entity.getTitre(), entity.getContenu());
    }

    private String sanitizeTitre(String titre) {
        if (titre == null || titre.isBlank()) {
            throw new IllegalArgumentException("Titre requis");
        }
        String trimmed = titre.trim();
        return trimmed.length() > 80 ? trimmed.substring(0, 80) : trimmed;
    }

    private String sanitizeContenu(String contenu) {
        if (contenu == null || contenu.isBlank()) {
            throw new IllegalArgumentException("Contenu requis");
        }
        String trimmed = contenu.trim();
        return trimmed.length() > 8000 ? trimmed.substring(0, 8000) : trimmed;
    }
}
