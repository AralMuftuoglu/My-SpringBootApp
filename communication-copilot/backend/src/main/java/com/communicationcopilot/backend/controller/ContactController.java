package com.communicationcopilot.backend.controller;

import com.communicationcopilot.backend.domain.Contact;
import com.communicationcopilot.backend.dto.ContactDtos;
import com.communicationcopilot.backend.exception.ContactPhoneAlreadyExistsException;
import com.communicationcopilot.backend.repository.AppUserRepository;
import com.communicationcopilot.backend.repository.ContactRepository;
import com.communicationcopilot.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.HashSet;
import java.util.Set;

import java.util.List;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactRepository contacts;
    private final AppUserRepository users;

    @GetMapping
    public List<ContactDtos.ContactResponse> list(@AuthenticationPrincipal UserPrincipal principal) {
        return contacts.findByOwnerIdOrderByFirstNameAsc(principal.userId())
                .stream()
                .map(this::toDto)
                .toList();
    }

    @GetMapping("/{id}")
    public ContactDtos.ContactResponse getOne(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        Contact c = contacts.findByIdAndOwnerId(id, principal.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Contact not found"));
        return toDto(c);
    }

    @PostMapping
    public ContactDtos.ContactResponse create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ContactDtos.CreateContactRequest req
    ) {
        var owner = users.findById(principal.userId()).orElseThrow();

        String phone = normalizePhone(req.phoneNumber());
        if (contacts.existsByOwnerIdAndPhoneNumber(principal.userId(), phone)) {
            throw new ContactPhoneAlreadyExistsException("Phone number already exists in your contacts");
        }

        Contact contact = Contact.builder()
                .firstName(req.firstName().trim())
                .lastName(req.lastName() == null ? null : req.lastName().trim())
                .phoneNumber(phone)
                .gender(req.gender())
                .age(req.age())
                .category(req.category())
                .owner(owner)
                .build();

        return toDto(contacts.save(contact));
    }

    @PutMapping("/{id}")
    public ContactDtos.ContactResponse update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ContactDtos.UpdateContactRequest req
    ) {
        Contact c = contacts.findByIdAndOwnerId(id, principal.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Contact not found"));

        String phone = normalizePhone(req.phoneNumber());
        if (contacts.existsByOwnerIdAndPhoneNumberAndIdNot(principal.userId(), phone, id)) {
            throw new ContactPhoneAlreadyExistsException("Phone number already exists in your contacts");
        }

        c.setFirstName(req.firstName().trim());
        c.setLastName(req.lastName() == null ? null : req.lastName().trim());
        c.setPhoneNumber(phone);
        c.setGender(req.gender());
        c.setAge(req.age());
        c.setCategory(req.category());

        return toDto(contacts.save(c));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        Contact c = contacts.findByIdAndOwnerId(id, principal.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Contact not found"));

        contacts.delete(c);
    }

    private ContactDtos.ContactResponse toDto(Contact c) {
        return new ContactDtos.ContactResponse(
                c.getId(),
                c.getFirstName(),
                c.getLastName(),
                c.getPhoneNumber(),
                c.getGender(),
                c.getAge(),
                c.getCategory(),
                c.getCreatedAt()
        );
    }

    @PostMapping("/import")
    public ContactDtos.BulkImportResponse importContacts(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ContactDtos.BulkImportRequest req
    ) {
        var owner = users.findById(principal.userId()).orElseThrow();

        boolean skipDup = req.skipDuplicates() == null || req.skipDuplicates();

        int inserted = 0;
        int skipped = 0;
        int invalid = 0;

        Set<String> seenPhones = new HashSet<>();

        for (var cReq : req.contacts()) {
            if (cReq == null) { invalid++; continue; }

            String first = cReq.firstName() == null ? "" : cReq.firstName().trim();
            String phone = normalizePhone(cReq.phoneNumber());

            if (first.isBlank() || phone == null || phone.isBlank()) {
                invalid++;
                continue;
            }

            // aynı request içindeki duplicate
            if (!seenPhones.add(phone)) {
                skipped++;
                continue;
            }

            // db duplicate (owner scope)
            boolean exists = contacts.existsByOwnerIdAndPhoneNumber(principal.userId(), phone);
            if (exists) {
                if (skipDup) { skipped++; continue; }
                throw new ContactPhoneAlreadyExistsException("Phone number already exists in your contacts");
            }

            Contact contact = Contact.builder()
                    .firstName(first)
                    .lastName(cReq.lastName() == null ? null : cReq.lastName().trim())
                    .phoneNumber(phone)
                    .gender(cReq.gender())
                    .age(cReq.age())
                    .category(cReq.category())
                    .owner(owner)
                    .build();

            contacts.save(contact);
            inserted++;
        }

        return new ContactDtos.BulkImportResponse(inserted, skipped, invalid);
    }

    private String normalizePhone(String raw) {
        if (raw == null) return null;
        // boşluk, -, (), vb temizle (frontend de yapıyor ama backend de güvenli olsun)
        return raw.trim().replaceAll("[^0-9+]", "");
    }
}
