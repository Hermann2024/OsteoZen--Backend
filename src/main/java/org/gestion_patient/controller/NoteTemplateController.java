package org.gestion_patient.controller;

import lombok.AllArgsConstructor;
import org.gestion_patient.entityDto.NoteTemplateDto;
import org.gestion_patient.service.NoteTemplateService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@AllArgsConstructor
@RequestMapping("api/note-templates")
public class NoteTemplateController {

    private final NoteTemplateService noteTemplateService;

    @GetMapping
    public ResponseEntity<List<NoteTemplateDto>> list() {
        return ResponseEntity.ok(noteTemplateService.listMine());
    }

    @PostMapping
    public ResponseEntity<NoteTemplateDto> create(@RequestBody NoteTemplateDto dto) {
        return new ResponseEntity<>(noteTemplateService.create(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<NoteTemplateDto> update(@PathVariable int id, @RequestBody NoteTemplateDto dto) {
        return ResponseEntity.ok(noteTemplateService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable int id) {
        noteTemplateService.delete(id);
        return ResponseEntity.ok("Modèle supprimé");
    }
}
