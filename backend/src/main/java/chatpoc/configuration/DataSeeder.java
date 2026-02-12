package chatpoc.configuration;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import chatpoc.model.User;
import chatpoc.model.UserRepository;
import chatpoc.model.UserRole;
import jakarta.annotation.PostConstruct;

@Component
public class DataSeeder {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @PostConstruct
    public void seedData() {
        if (userRepository.findByEmail("agent@ycyw.com").isEmpty()) {
            User agent = new User();
            agent.setEmail("agent@ycyw.com");
            agent.setFirstName("Support");
            agent.setLastName("Agent");
            agent.setPassword(passwordEncoder.encode("support123"));
            agent.setRole(UserRole.SUPPORT);
            userRepository.save(agent);
            System.out.println("Support agent account created: agent@ycyw.com / support123");
        }
    }
}
