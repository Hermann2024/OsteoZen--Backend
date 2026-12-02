package org.gestion_patient.security;

import lombok.AllArgsConstructor;
import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.AppUser;
import org.gestion_patient.repository.AppUserRepository;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collection;

@Service
@AllArgsConstructor
public class AppUserDetailService implements UserDetailsService {

    private final AppUserRepository appUserRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        try {
            AppUser appUser = appUserRepository.findByIdentiteEmailSearch(Crypto.searchToken(email));
            if (appUser == null) {
                throw new UsernameNotFoundException("no appUser found with " + email);
            }
            Collection<GrantedAuthority> authorities = new ArrayList<>();
            authorities.add(new SimpleGrantedAuthority(appUser.getRole().getNomRole()));
            Integer orgId = appUser.getOrganisation() != null
                    ? appUser.getOrganisation().getIdOrganisation()
                    : null;
            return new PraticienDetails(
                    appUser.getIdAppUser(),
                    orgId,
                    Crypto.decryptService(appUser.getIdentite().getEmail()),
                    appUser.getPassword(),
                    authorities
            );
        } catch (UsernameNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new UsernameNotFoundException("Unable to load user", e);
        }
    }
}
