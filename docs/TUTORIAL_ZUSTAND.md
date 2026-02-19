# Guía Completa: Flujo de Autenticación y Sincronización de Estado

Para agregar nuevos campos al perfil del usuario y que persistan en toda la aplicación, debes seguir este flujo exacto. Si saltas un paso, el estado podría quedar vacío o borrarse automáticamente.

---

## 1. Definir el Campo en el Store (Zustand)

Archivo: `store/useAuthStore.ts`

Agrega el campo a la interfaz `UserProfile` para que TypeScript y el Store lo reconozcan.

```typescript
interface UserProfile {
  id: string;
  // ... campos existentes
  nuevo_campo?: string; // ← 1. AGREGAR AQUÍ
}
```

---

## 2. Capturar el Campo en NextAuth

Archivo: `lib/auth.ts`

NextAuth maneja la sesión del lado del servidor y las cookies. Debes mapear el nuevo campo en tres lugares dentro de este archivo:

1.  **En `authorize`**: Extrae el dato del JSON que devuelve tu API.
    ```typescript
    // Dentro de authorize...
    return {
      id: user.id,
      // ...
      nuevo_campo: data.campo_api || "", // ← 2. MAPEAR DESDE EL API
    };
    ```
2.  **En el callback `jwt`**: Pasa el campo del objeto `user` al `token`.
    ```typescript
    async jwt({ token, user }) {
      if (user) {
        token.user = {
          ...token.user,
          nuevo_campo: user.nuevo_campo // ← 3. PASAR AL TOKEN
        };
      }
      return token;
    }
    ```
3.  **En el callback `session`**: Pasa el campo del `token` a la `session` (lo que ve el frontend).
    ```typescript
    async session({ session, token }) {
      session.user = token.user; // Normalmente esto ya pasa todo el objeto
      return session;
    }
    ```

---

## 3. Guardar en el Login (Frontend)

Archivo: `components/ui/loginForm.tsx`

Cuando el usuario hace login manual, guardamos los datos inmediatamente en Zustand antes de redireccionar.

```typescript
// Dentro de handleLogin...
const user = userData.admin || userData.user;

useAuthStore.getState().setProfile({
  id: String(user.id),
  // ...
  nuevo_campo: user.campo_api || "", // ← 4. AHORRAR PARA USO INMEDIATO
});
```

---

## 4. Sincronizar en Segundo Plano (IMPORTANTE)

Archivo: `components/auth/AuthSync.tsx`

Este componente es **CRÍTICO**. Si NextAuth refresca la sesión o el usuario entra directamente a una URL, este componente actualiza Zustand. **Si no agregas el campo aquí, AuthSync lo borrará de Zustand**.

```typescript
// Dentro del useEffect de AuthSync.tsx
setProfile({
  id: session.user.id,
  // ...
  nuevo_campo: (session.user as any).nuevo_campo || "", // ← 5. MANTENER SINCRONIZADO
});
```

---

## Resumen de Checklist

Si vas a agregar un campo llamado `avatar_url`:

- [ ] `store/useAuthStore.ts` (Interfaz)
- [ ] `lib/auth.ts` (Authorize mapping)
- [ ] `lib/auth.ts` (JWT callback mapping)
- [ ] `components/ui/loginForm.tsx` (Set manual al loguear)
- [ ] `components/auth/AuthSync.tsx` (Set automático para mantener sincronía)

> [!TIP]
> **¿Por qué tanto lío?**
> NextAuth se encarga de la seguridad y persistencia en cookies/servidor. Zustand se encarga de que el frontend sea rápido y reactivo. `AuthSync` es el puente que une ambos mundos.
