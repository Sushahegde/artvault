package com.artvault.config;

import com.artvault.model.User;
import com.artvault.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates the artist's admin account on startup if it doesn't exist yet,
 * from ADMIN_EMAIL / ADMIN_PASSWORD. This keeps passwords out of SQL files and Git.
 */
@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminAccountInitializer.class);
    private static final String DEV_DEFAULT_PASSWORD = "admin12345";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties props;

    public AdminAccountInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder, AppProperties props) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.props = props;
    }

    @Override
    public void run(ApplicationArguments args) {
        String email = props.admin().email().trim().toLowerCase();
        String password = props.admin().password();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        userRepository.save(new User(email, passwordEncoder.encode(password), User.ROLE_ADMIN));
        log.info("Created admin account {}", email);
        if (DEV_DEFAULT_PASSWORD.equals(password)) {
            log.warn("Admin is using the development default password. Set ADMIN_PASSWORD before deploying!");
        }
    }
}
