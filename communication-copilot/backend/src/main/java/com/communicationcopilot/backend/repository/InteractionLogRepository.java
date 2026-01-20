package com.communicationcopilot.backend.repository;

import com.communicationcopilot.backend.domain.InteractionLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InteractionLogRepository extends JpaRepository<InteractionLog, Long> {
    List<InteractionLog> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}
