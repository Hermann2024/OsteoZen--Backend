package org.gestion_patient.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "note_template")
public class NoteTemplate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_note_template")
    private int idNoteTemplate;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_appuser", nullable = false)
    private AppUser appUser;

    @Column(name = "titre", nullable = false, length = 80)
    private String titre;

    @Lob
    @Column(name = "contenu", columnDefinition = "TEXT", nullable = false)
    private String contenu;

    @Column(name = "created_at")
    private Instant createdAt;
}
