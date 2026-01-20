package com.communicationcopilot.backend.repository;

import com.communicationcopilot.backend.domain.Contact;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContactRepository extends JpaRepository<Contact, Long> {

    List<Contact> findByOwnerIdOrderByFirstNameAsc(Long ownerId);

    Optional<Contact> findByIdAndOwnerId(Long id, Long ownerId);

    boolean existsByOwnerIdAndPhoneNumber(Long ownerId, String phoneNumber);

    boolean existsByOwnerIdAndPhoneNumberAndIdNot(Long ownerId, String phoneNumber, Long id);
}
