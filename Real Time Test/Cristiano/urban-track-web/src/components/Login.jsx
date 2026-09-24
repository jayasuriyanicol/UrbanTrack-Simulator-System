import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TextInput, PasswordInput, Button, Text, Stack, Title, Anchor, Paper, Loader } from '@mantine/core';
import logoNavy from '../assets/logo-bus/urbantrack-logo-navy.png';

export default function Login({ onLoginSuccess }) {
  
  const [formMode, setFormMode] = useState('login'); 
  const [resetToken, setResetToken] = useState(null); 

  // *Form Fields
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // *UI States
  const [status, setStatus] = useState('form');
  const [errorMessage, setErrorMessage] = useState('');
  const [successText, setSuccessText] = useState('');

  // *CHECK: If the URL contains a reset token, set the form mode to 'reset-password' and store the token
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get('token');
    
    if (tokenFromUrl && window.location.pathname.includes('/reset-password')) {
      setResetToken(tokenFromUrl);
      setFormMode('reset-password');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');


    // *LOGIC: Determine which API endpoint to call based on the form mode
    try {
       
      // *CASE A: Registration
      if (formMode === 'register') {
        await axios.post('http://localhost:8080/api/auth/register', { nome, email, password });
        setTimeout(() => {
          setSuccessText('Registrazione completata! Ora puoi accedere.');
          setStatus('success');
          setTimeout(() => {
            setFormMode('login');
            setStatus('form');
            setPassword('');
            setNome('');
          }, 2000);
        }, 800);
      } 
      
      // *CASE B: Login
      else if (formMode === 'login') {
        const response = await axios.post('http://localhost:8080/api/auth/login', { email, password });
        setTimeout(() => {
          const { token, email: userEmail, ruolo, nome: userName } = response.data;
          localStorage.setItem('jwt_token', token);
          localStorage.setItem('user_email', userEmail);
          localStorage.setItem('user_role', ruolo);
          if (userName) localStorage.setItem('user_name', userName);

          setSuccessText('Accesso eseguito con SUCCESSO!');
          setStatus('success');
          setTimeout(() => {
            if (onLoginSuccess) onLoginSuccess(token, userEmail, userName);
          }, 1000);
        }, 800);
      } 
      
      // *CASE C: Forgot Password
      else if (formMode === 'forgot-password') {
        await axios.post('http://localhost:8080/api/auth/forgot-password', { email });
        setTimeout(() => {
          setSuccessText('Controlla la tua email! Ti abbiamo inviato il link per il ripristino.');
          setStatus('success');
          setTimeout(() => {
            setFormMode('login');
            setStatus('form');
            setEmail('');
          }, 3500);
        }, 800);
      } 
      
      // *CASE D: Reset Password
      else if (formMode === 'reset-password') {
        await axios.post('http://localhost:8080/api/auth/reset-password', { 
          token: resetToken, 
          newPassword: password 
        });
        setTimeout(() => {
          setSuccessText('Password aggiornata! Verrai reindirizzato al login.');
          setStatus('success');
          setTimeout(() => {
            // Pulisce l'URL per rimuovere il token
            window.history.pushState({}, document.title, "/"); 
            setFormMode('login');
            setStatus('form');
            setPassword('');
          }, 2500);
        }, 800);
      }

    } catch (err) {
      console.error('Errore API:', err);
      setTimeout(() => {
        const serverMsg = err.response?.data;
        let readableError = typeof serverMsg === 'string' ? serverMsg : 'Si è verificato un errore.';
        
        if (!serverMsg) {
            readableError = 'Errore di connessione al server.';
        }
        
        setErrorMessage(readableError);
        setStatus('error');
      }, 600);
    }
  };

  return (
    <Paper 
      p="xl" 
      radius="md" 
      shadow="xl" 
      style={{ 
        backgroundColor: '#ffffff', 
        opacity: 1, 
        backdropFilter: 'none',
        minHeight: '280px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}
    >
      {/* --- LOADING --- */}
      {status === 'loading' && (
        <Stack align="center" spacing="lg" py="md">
          <img src={logoNavy} alt="UrbanTrack" style={{ height: '52px', width: 'auto', display: 'block' }} />
          <Loader color="#002147" size="md" type="dots" />
          <Text size="xs" c="dimmed" fw={500}>Elaborazione in corso...</Text>
        </Stack>
      )}

      {/* --- SUCCESS --- */}
      {status === 'success' && (
        <Stack align="center" spacing="md" py="sm">
          <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', display: 'block' }} />
          <div style={{
            width: '44px', height: '44px', borderRadius: '50%',
            backgroundColor: '#e6f4ea', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#137333', fontSize: '20px', fontWeight: 'bold'
          }}>✓</div>
          <Title order={4} c="#002147" fw={600}>Operazione riuscita</Title>
          <Text size="xs" c="dimmed" ta="center">{successText}</Text>
        </Stack>
      )}

      {/* --- ERROR --- */}
      {status === 'error' && (
        <Stack align="center" spacing="sm">
          <img src={logoNavy} alt="UrbanTrack" style={{ height: '40px', width: 'auto', display: 'block' }} />
          <div style={{
            width: '40px', height: '40px', borderRadius: '50%',
            backgroundColor: '#fce8e6', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#c5221f', fontSize: '18px', fontWeight: 'bold'
          }}>✕</div>
          <Title order={4} c="#c5221f" fw={600}>Operazione Fallita</Title>
          <Text size="xs" c="dimmed" ta="center" maw={260} style={{ lineHeight: '1.4' }}>
            {errorMessage}
          </Text>
          <Button 
            fullWidth size="xs" radius="sm" style={{ backgroundColor: '#002147', marginTop: '8px' }}
            onClick={() => setStatus('form')}
          >
            Riprova
          </Button>
        </Stack>
      )}

      {/* --- MAIN FORM --- */}
      {status === 'form' && (
        <Stack align="center" spacing="md">
          <div style={{ marginBottom: '4px' }}>
            <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', display: 'block' }} />
          </div>

          <Stack align="center" spacing={4} style={{ textAlign: 'center' }}>
            <Title order={4} c="#002147" fw={600} lts="-0.5px">
              {formMode === 'login' && 'Bentornato'}
              {formMode === 'register' && 'Crea account'}
              {formMode === 'forgot-password' && 'Password Dimenticata'}
              {formMode === 'reset-password' && 'Nuova Password'}
            </Title>
            <Text size="xs" c="dimmed" maw={260}>
              {formMode === 'login' && 'Accedi al pannello di controllo e gestione flotta.'}
              {formMode === 'register' && 'Inserisci i tuoi dati per abilitare i permessi operativi.'}
              {formMode === 'forgot-password' && 'Inserisci la tua email. Ti invieremo un link sicuro per reimpostare la password.'}
              {formMode === 'reset-password' && 'Inserisci la tua nuova password sicura per questo account.'}
            </Text>
          </Stack>

          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <Stack spacing="sm">
              
              {/* Name */}
              {formMode === 'register' && (
                <TextInput
                  placeholder="Nome e Cognome"
                  value={nome} onChange={(e) => setNome(e.target.value)}
                  required size="sm" radius="sm" variant="filled"
                />
              )}

              {/*Email*/}
              {formMode !== 'reset-password' && (
                <TextInput
                  placeholder="nome@urbantrack.it"
                  type="email"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  required size="sm" radius="sm" variant="filled"
                />
              )}

              {/*Password*/}
              {formMode !== 'forgot-password' && (
                <PasswordInput
                  placeholder={formMode === 'reset-password' ? "Nuova Password" : "Password"}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  required size="sm" radius="sm" variant="filled"
                />
              )}

              <Button 
                type="submit" fullWidth size="sm" radius="sm"
                style={{ backgroundColor: '#002147', fontWeight: 500, marginTop: '4px' }}
              >
                {formMode === 'login' && 'Accedi'}
                {formMode === 'register' && 'Registrati'}
                {formMode === 'forgot-password' && 'Invia Link di Ripristino'}
                {formMode === 'reset-password' && 'Salva Password'}
              </Button>
            </Stack>
          </form>

          {/* Navigation Links */}
          <Stack spacing={4} mt={4} align="center">
            
            {/* Link "Password Dimenticata?" solo in Login */}
            {formMode === 'login' && (
              <Anchor component="button" type="button" c="dimmed" size="xs" onClick={() => setFormMode('forgot-password')}>
                Hai dimenticato la password?
              </Anchor>
            )}

            <Text size="xs" c="dimmed" ta="center">
              {formMode === 'register' && 'Hai già un account? '}
              {formMode === 'login' && 'Non hai un account? '}
              {formMode === 'forgot-password' && 'Ti sei ricordato la password? '}
              
              {formMode !== 'reset-password' && (
                <Anchor 
                  component="button" type="button" c="#002147" fw={500} size="xs"
                  onClick={() => {
                    setFormMode(formMode === 'login' ? 'register' : 'login');
                    setErrorMessage('');
                  }}
                >
                  {formMode === 'login' ? 'Richiedi accesso' : 'Torna al Login'}
                </Anchor>
              )}
            </Text>

          </Stack>
        </Stack>
      )}
    </Paper>
  );
}