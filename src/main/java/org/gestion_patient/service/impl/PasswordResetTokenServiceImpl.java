package org.gestion_patient.service.impl;

import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.AppUser;
import org.gestion_patient.entity.PasswordResetToken;
import org.gestion_patient.exception.ResourceNotFoundException;
import org.gestion_patient.repository.AppUserRepository;
import org.gestion_patient.repository.PasswordResetTokenRepository;
import org.gestion_patient.service.EmailService;
import org.gestion_patient.service.PasswordResetTokenService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.UUID;

@Service
public class PasswordResetTokenServiceImpl implements PasswordResetTokenService {
    private final AppUserRepository appUserRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final String frontendUrl;

    public PasswordResetTokenServiceImpl(
            AppUserRepository appUserRepository,
            PasswordResetTokenRepository tokenRepository,
            EmailService emailService,
            PasswordEncoder passwordEncoder,
            @Value("${app.frontend.url:http://localhost:5173}") String frontendUrl
    ) {
        this.appUserRepository = appUserRepository;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void forgotPassword(String email) throws Exception {
        AppUser appUser = appUserRepository.findByIdentiteEmailSearch(Crypto.searchToken(email));
        // Réponse générique anti-énumération : ne pas révéler si le compte existe
        if (appUser == null) {
            return;
        }
        PasswordResetToken passwordResetToken = tokenRepository.findByAppUser(appUser);
        if (passwordResetToken != null) {
            tokenRepository.delete(passwordResetToken);
        }

        String token = UUID.randomUUID().toString();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setToken(token);
        resetToken.setAppUser(appUser);
        resetToken.setExpiryDate(new Date(System.currentTimeMillis() + 24 * 60 * 60 * 1000));
        tokenRepository.save(resetToken);

        String resetUrl = frontendUrl + "/reset-password?token=" + token;
        emailService.sendEmail(
                Crypto.decryptService(appUser.getIdentite().getEmail()),
                "Réinitialisation du mot de passe",
                "Pour réinitialiser votre mot de passe, cliquez sur le lien ci-dessous:\n" + resetUrl
        );
    }

    @Override
    public void resetPassword(String password,String token) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token);
        if (resetToken == null || resetToken.getExpiryDate().before(new Date())) {
           throw new ResourceNotFoundException("token not found");
        }

        AppUser appUser= resetToken.getAppUser();
        appUser.setPassword(passwordEncoder.encode(password));
        appUserRepository.save(appUser);

        tokenRepository.delete(resetToken);

    }
}
