import React, { useState } from 'react';
import axios from 'axios';
import { TextInput, PasswordInput, Button, Text, Stack, Title, Anchor, Paper, Loader } from '@mantine/core';
import logoNavy from '../assets/logo-bus/urbantrack-logo-navy.png';

export default function Login({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [status, setStatus] = useState('form');
  const [errorMessage, setErrorMessage] = useState('');
  const [successText, setSuccessText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    const endpoint = isRegistering 
      ? 'http://localhost:8080/api/auth/register' 
      : 'http://localhost:8080/api/auth/login';

    const payload = isRegistering ? { nome, email, password } : { email, password };

    try {
      const response = await axios.post(endpoint, payload);

      setTimeout(() => {
        if (isRegistering) {
          setSuccessText('Registrazione completata con SUCCESSO ! Ora puoi accedere.');
          setStatus('success');
          setTimeout(() => {
            setIsRegistering(false);
            setStatus('form');
            setPassword('');
            setNome('');
          }, 2000);
        } else {
          const { token, email: userEmail, ruolo, nome: userName } = response.data;
          localStorage.setItem('jwt_token', token);
          localStorage.setItem('user_email', userEmail);
          localStorage.setItem('user_role', ruolo);
          if (userName) localStorage.setItem('user_name', userName);

          setSuccessText('Accesso eseguito con SUCCESSO!');
          setStatus('success');

          setTimeout(() => {
            if (onLoginSuccess) {
              onLoginSuccess(token, userEmail, userName);
            }
          }, 1000);
        }
      }, 800);

    } catch (err) {
      console.error('Errore:', err);
      setTimeout(() => {
        const serverMsg = err.response?.data;
        const readableError = typeof serverMsg === 'string' 
          ? serverMsg 
          : (isRegistering ? 'Errore durante la registrazione. Riprova.' : 'Credenziali non valide o errore di connessione.');
        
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
        WebkitBackdropFilter: 'none',
        minHeight: '280px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}
    >
      {/*LOADING STATUS LOGO*/}
      {status === 'loading' && (
        <Stack align="center" spacing="lg" py="md">
          <img 
            src={logoNavy} 
            alt="UrbanTrack" 
            style={{ height: '52px', width: 'auto', objectFit: 'contain', display: 'block' }} 
          />
          <Loader color="#002147" size="md" type="dots" />
          <Text size="xs" c="dimmed" fw={500}>
            {isRegistering ? 'Creazione account in corso...' : 'Verifica credenziali in corso...'}
          </Text>
        </Stack>
      )}

      {/* SUCCESS STATE */}
      {status === 'success' && (
        <Stack align="center" spacing="md" py="sm">
          <img 
            src={logoNavy} 
            alt="UrbanTrack" 
            style={{ height: '46px', width: 'auto', objectFit: 'contain', display: 'block' }} 
          />
          <div style={{
            width: '44px', height: '44px', borderRadius: '50%',
            backgroundColor: '#e6f4ea', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#137333', fontSize: '20px', fontWeight: 'bold'
          }}>
            ✓
          </div>
          <Title order={4} c="#002147" fw={600}>Operazione riuscita</Title>
          <Text size="xs" c="dimmed" ta="center">{successText}</Text>
        </Stack>
      )}

      {/* ERROR STATE with motivation */}
      {status === 'error' && (
        <Stack align="center" spacing="sm">
          <img 
            src={logoNavy} 
            alt="UrbanTrack" 
            style={{ height: '40px', width: 'auto', objectFit: 'contain', display: 'block' }} 
          />
          <div style={{
            width: '40px', height: '40px', borderRadius: '50%',
            backgroundColor: '#fce8e6', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#c5221f', fontSize: '18px', fontWeight: 'bold'
          }}>
            ✕
          </div>
          <Title order={4} c="#c5221f" fw={600}>Accesso Negato</Title>
          <Text size="xs" c="dimmed" ta="center" maw={260} style={{ lineHeight: '1.4' }}>
            {errorMessage}
          </Text>
          <Button 
            fullWidth 
            size="xs" 
            radius="sm"
            style={{ backgroundColor: '#002147', marginTop: '8px' }}
            onClick={() => setStatus('form')}
          >
            Riprova
          </Button>
        </Stack>
      )}

      {/*FORM STATE: Login/Registration*/}
      {status === 'form' && (
        <Stack align="center" spacing="md">
          <div style={{ marginBottom: '4px' }}>
            <img 
              src={logoNavy} 
              alt="UrbanTrack" 
              style={{ height: '46px', width: 'auto', objectFit: 'contain', display: 'block' }} 
            />
          </div>

          <Stack align="center" spacing={4} style={{ textAlign: 'center' }}>
            <Title order={4} c="#002147" fw={600} lts="-0.5px">
              {isRegistering ? 'Crea account' : 'Bentornato'}
            </Title>
            <Text size="xs" c="dimmed" maw={260}>
              {isRegistering 
                ? 'Inserisci i tuoi dati per abilitare i permessi operativi.' 
                : 'Accedi al pannello di controllo e gestione flotta.'}
            </Text>
          </Stack>

          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <Stack spacing="sm">
              {/*Field Name visible only during registration */}
              {isRegistering && (
                <TextInput
                  placeholder="Nome e Cognome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                  size="sm"
                  radius="sm"
                  variant="filled"
                />
              )}

              <TextInput
                placeholder="nome@urbantrack.it"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                size="sm"
                radius="sm"
                variant="filled"
              />

              <PasswordInput
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                size="sm"
                radius="sm"
                variant="filled"
              />

              <Button 
                type="submit" 
                fullWidth 
                size="sm"
                radius="sm"
                style={{ 
                  backgroundColor: '#002147', 
                  fontWeight: 500,
                  letterSpacing: '-0.2px',
                  marginTop: '4px'
                }}
              >
                {isRegistering ? 'Registrati' : 'Accedi'}
              </Button>
            </Stack>
          </form>

          <Text size="xs" c="dimmed" ta="center" mt={4}>
            {isRegistering ? 'Hai già un account? ' : 'Non hai un account? '}
            <Anchor 
              component="button" 
              type="button" 
              c="#002147" 
              fw={500}
              size="xs"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setErrorMessage('');
              }}
            >
              {isRegistering ? 'Accedi' : 'Richiedi accesso'}
            </Anchor>
          </Text>
        </Stack>
      )}
    </Paper>
  );
}