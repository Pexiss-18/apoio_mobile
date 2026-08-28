# Snippets de registro de rota

Depois de criar um arquivo de tela, cole o bloco correspondente no `_layout.tsx`.

---

## Registrar uma ABA nova
Arquivo: `app/(drawer)/(tabs)/_layout.tsx` — cole dentro do `<Tabs>`:

```tsx
<Tabs.Screen
  name="NOME_DO_ARQUIVO"
  options={{
    title: 'Título da Aba',
    tabBarIcon: ({ color, size }) => (
      <Ionicons name="star" size={size} color={color} />
    ),
  }}
/>
```

---

## Registrar uma tela no DRAWER
Arquivo: `app/(drawer)/_layout.tsx` — cole dentro do `<Drawer>`:

```tsx
<Drawer.Screen
  name="NOME_DO_ARQUIVO"
  options={{
    drawerLabel: 'Texto no menu',
    title: 'Texto no header',
    drawerIcon: ({ color, size }) => (
      <Ionicons name="information-circle" size={size} color={color} />
    ),
  }}
/>
```

---

## Registrar uma tela no STACK raiz
Arquivo: `app/_layout.tsx` — cole dentro do `<Stack>`:

```tsx
<Stack.Screen name="detalhe/[id]" options={{ title: 'Detalhe' }} />
```

Como modal:
```tsx
<Stack.Screen name="detalhe/[id]" options={{ presentation: 'modal', title: 'Detalhe' }} />
```

---

## Envolver o app com o SessionProvider
Arquivo: `app/_layout.tsx`:

```tsx
import { SessionProvider } from '@/src/context/SessionContext';

export default function RootLayout() {
  return (
    <SessionProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* ...as Stack.Screen existentes... */}
      </Stack>
      <StatusBar style="auto" />
    </SessionProvider>
  );
}
```

---

## Proteger rotas (SDK 53+)
Arquivo: `app/_layout.tsx`:

```tsx
const { session } = useSession();

<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="index" />
  <Stack.Screen name="login" />
  <Stack.Protected guard={!!session}>
    <Stack.Screen name="(drawer)" />
  </Stack.Protected>
  <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
</Stack>
```

---

## Registrar um Use Case novo no container
Arquivo: `src/factory/container.ts`:

```ts
import { MeuUseCase } from "../use_cases/MeuUseCase";

class Container {
    // ...
    public readonly meuUseCase: MeuUseCase;              // ← 1. declara

    private constructor() {
        this.inMemoryObservationRepository = InMemoryObservationRepository.getInstance();
        // ...
        this.meuUseCase = new MeuUseCase(this.inMemoryObservationRepository);  // ← 2. injeta
    }
}
```

---

## Ícones do Ionicons mais usados

```
camera  camera-outline  camera-reverse
image   images-outline  list  list-outline
map     map-outline     location  location-outline
leaf    home            person  settings
mail    mail-outline    lock-closed-outline
log-out-outline  information-circle  star  trash  add  checkmark
```

Uso:
```tsx
import { Ionicons } from '@expo/vector-icons';
<Ionicons name="camera" size={24} color="#18181B" />
```

Catálogo completo: https://icons.expo.fyi
