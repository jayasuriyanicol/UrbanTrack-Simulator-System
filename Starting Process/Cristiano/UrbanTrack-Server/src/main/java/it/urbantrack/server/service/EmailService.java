package it.urbantrack.server.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendPasswordResetEmail(String toEmail, String resetToken) {


        // *Create a simple email message with the reset link and send it to the user
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("urbantracksupport@gmail.com"); 
        message.setTo(toEmail);
        message.setSubject("UrbanTrack - Reset della Password");

        // *Construct the reset URL with the token as a query parameter
        String resetUrl = "http://localhost:5173/reset-password?token=" + resetToken;

        message.setText("Ciao,\n\n" +
                "Hai richiesto il reset della password per il tuo pannello UrbanTrack.\n\n" +
                "Clicca sul link sottostante per impostare una nuova password:\n" +
                resetUrl + "\n\n" +
                "ATTENZIONE: Questo link scadrà in 15 minuti per motivi di sicurezza.\n\n" +
                "Se non hai richiesto tu il reset, ignora questa email.\n\n" +
                "Saluti,\nIl team di UrbanTrack");

        mailSender.send(message);
    }
}