package com.medicare.medicareplus.repository;

import com.medicare.medicareplus.entity.Token;
import com.medicare.medicareplus.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Long> {

    Optional<Token> findByToken(String token);

    List<Token> findAllByUserAndExpiredFalseAndRevokedFalse(User user);
}
