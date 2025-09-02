# Integração WordPress com WPGraphQL - ComMarília.com

## Visão Geral

O ComMarília.com foi atualizado para integração completa com WordPress, incluindo suporte tanto para REST API quanto para WPGraphQL. O sistema mantém compatibilidade total com o código atual enquanto permite escolher entre diferentes métodos de comunicação com o WordPress.

## Estrutura de Arquivos

### Novos Arquivos Criados

```
/types/wordpress.ts                    # Tipos TypeScript para WordPress REST API
/types/wpgraphql.ts                   # Tipos TypeScript para WPGraphQL
/services/wordpress-api.ts            # Serviço para comunicação com WordPress REST API
/services/wpgraphql-client.ts         # Cliente WPGraphQL
/services/wpgraphql-content-service.ts # Serviço de conteúdo para GraphQL
/services/content-service.ts          # Serviço híbrido (WordPress + Mock)
/hooks/useWordPress.ts                # React hooks para WordPress REST API
/hooks/useWordPressGraphQL.ts         # React hooks para WPGraphQL
/config/wordpress.ts                  # Configuração do WordPress
/.env.example                         # Exemplo de configuração
```

### Arquivos Modificados

```
/data/mockNews.ts           # Atualizado para compatibilidade WordPress
/components/Home.tsx        # Usando novo content service
/components/StoryCard.tsx   # Compatível com tipos WordPress
/components/StoryPlayer.tsx # Compatível com tipos WordPress  
/components/NewsModal.tsx   # Compatível com tipos WordPress
```

## Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto (veja `.env.example`):

```env
# WordPress REST API Configuration
NEXT_PUBLIC_WORDPRESS_API_URL=https://commarilia.com/wp-json/wp/v2

# WPGraphQL Configuration
NEXT_PUBLIC_WPGRAPHQL_ENDPOINT=https://commarilia.com/graphql

# API Type: 'rest' ou 'graphql' (padrão: graphql)
NEXT_PUBLIC_API_TYPE=graphql

# Development Mode (opcional - force mock data)
NODE_ENV=development
```

### Modo de Desenvolvimento vs Produção

**Desenvolvimento (usa dados mock):**
- `NODE_ENV=development` + sem `NEXT_PUBLIC_WORDPRESS_API_URL`
- Ou quando offline

**Produção (usa WordPress API):**
- `NEXT_PUBLIC_WORDPRESS_API_URL` configurada
- Fallback automático para mock em caso de erro

## WordPress Setup

### Plugins Recomendados

#### Para GraphQL (Recomendado):
1. **WPGraphQL** - Plugin principal para GraphQL
2. **WPGraphQL for Advanced Custom Fields** - Integração ACF com GraphQL
3. **WPGraphQL CORS** - Configuração CORS para GraphQL

#### Para REST API:
1. **Advanced Custom Fields (ACF)** - Para campos customizados
2. **REST API Authentication** - Para autenticação se necessário
3. **WP REST API Cache** - Para performance

#### Ambos:
1. **Advanced Custom Fields (ACF)** - Campos customizados essenciais

### Campos Customizados (ACF)

Configure estes campos no WordPress para funcionalidade completa:

```php
// Para Posts
'subtitle' => 'Subtítulo da notícia',
'reading_time' => 'Tempo de leitura (minutos)',
'priority' => 'Prioridade (normal|high|urgent)',
'story_screens' => 'Telas do story (repeater)',
'category_color' => 'Cor da categoria',
'seo_title' => 'Título SEO',
'seo_description' => 'Descrição SEO',
'social_image' => 'Imagem para redes sociais',

// Para Categorias  
'color' => 'Cor da categoria',
'icon' => 'Ícone da categoria',
'priority' => 'Prioridade de exibição',

// Para Autores
'bio' => 'Biografia',
'social_media' => 'Redes sociais',
'profile_image' => 'Foto de perfil',
```

### Story Screens (Repeater Field)

Configure um campo repeater chamado `story_screens` com:

```php
[
  'type' => 'select',
  'choices' => ['text', 'image', 'quote', 'video'],
  'name' => 'type'
],
[
  'type' => 'textarea',
  'name' => 'content'
],
[
  'type' => 'image',
  'name' => 'image'
],
[
  'type' => 'text',
  'name' => 'quote'
],
[
  'type' => 'text', 
  'name' => 'author'
],
[
  'type' => 'url',
  'name' => 'video_url'
]
```

## Uso da API

### Hooks Disponíveis

#### Hooks GraphQL (Recomendado):
```tsx
import { 
  usePostsGraphQL, 
  usePostGraphQL, 
  useCategoriesGraphQL, 
  usePostSearchGraphQL 
} from '../hooks/useWordPressGraphQL';

// Listar posts
const { posts, loading, error, hasMore, loadMore, refresh } = usePostsGraphQL({
  perPage: 20,
  categoryId: 1
});

// Post individual
const { post, loading, error } = usePostGraphQL(123);

// Busca
const { results, loading, search, clearResults } = usePostSearchGraphQL();

// Categorias
const { categories, loading, error } = useCategoriesGraphQL();
```

#### Hooks REST API:
```tsx
import { usePosts, usePost, useCategories, usePostSearch } from '../hooks/useWordPress';

// Listar posts
const { posts, loading, error, hasMore, loadMore, refresh } = usePosts({
  per_page: 20,
  categories: [1, 2, 3]
});

// Post individual
const { post, loading, error } = usePost(123);

// Busca
const { results, loading, search, clearResults } = usePostSearch();

// Categorias
const { categories, loading, error } = useCategories();
```

#### Hook Unificado (Automático):
```tsx
import { useWordPressUnified } from '../hooks/useWordPressGraphQL';

// Usa GraphQL ou REST automaticamente baseado na configuração
const { posts, loading, error, hasMore, loadMore, refresh, apiType } = useWordPressUnified({
  perPage: 20,
  categoryId: 1
});
```

### Content Service Direto

```tsx
import { contentService } from '../services/content-service';

// Automático (WordPress em produção, mock em dev)
const posts = await contentService.getPosts({ per_page: 10 });
const post = await contentService.getPost(123);
const categories = await contentService.getCategories();
```

## Estrutura de Dados

### ComMariliaPost (Interface Principal)

```typescript
interface ComMariliaPost {
  id: number;
  title: string;
  subtitle: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  category: string;
  categoryColor: string;
  author: {
    id: number;
    name: string;
    avatar?: string;
  };
  publishDate: string;
  readingTime: number;
  slug: string;
  link: string;
  priority: 'normal' | 'high' | 'urgent';
  screens: StoryScreen[];
  tags: string[];
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImage?: string;
  };
}
```

## Performance

### Cache Sistema

- Cache automático de 5 minutos para requisições
- Máximo 100 entradas em cache
- Limpeza automática de entradas expiradas
- Cache desabilitado no servidor (SSR)

### Otimizações

1. **Lazy Loading** - Imagens carregam conforme necessário
2. **Infinite Scroll** - Carregamento progressivo de posts
3. **Fallback Automático** - Mock data em caso de erro
4. **Retry Logic** - 3 tentativas com delay em caso de falha

## Migração Gradual

### Fase 1: Preparação (Atual)
- ✅ Estrutura WordPress implementada
- ✅ Compatibilidade mantida
- ✅ Sistema híbrido funcionando

### Fase 2: WordPress Setup
- ⏳ Configure WordPress com campos customizados
- ⏳ Importe conteúdo existente
- ⏳ Configure permissões de API

### Fase 3: Produção
- ⏳ Configure variáveis de ambiente
- ⏳ Teste integração completa
- ⏳ Deploy e monitoramento

### Fase 4: Otimização
- ⏳ Implement caching estratégico
- ⏳ CDN para imagens
- ⏳ Análise e otimização de performance

## Compatibilidade

### Backward Compatibility

Todos os componentes existentes continuam funcionando:
- ✅ Interface `NewsStory` mantida
- ✅ Propriedades antigas mapeadas
- ✅ Fallback para dados mock
- ✅ Zero breaking changes

### Forward Compatibility

Preparado para recursos futuros:
- ✅ Autenticação de usuários
- ✅ Comentários
- ✅ Favoritos/Bookmarks
- ✅ Push notifications
- ✅ Analytics avançados

## Monitoramento

### Logs e Errors

```javascript
// Automaticamente logs erros da API
console.warn('Failed to fetch from WordPress, falling back to mock data:', error);

// Cache hits/misses
console.debug('Cache hit for key:', cacheKey);
```

### Métricas Importantes

1. **API Response Time** - Tempo de resposta WordPress
2. **Cache Hit Rate** - Taxa de acerto do cache
3. **Fallback Usage** - Frequência uso dados mock
4. **Error Rate** - Taxa de erro da API

## Troubleshooting

### Problemas Comuns

**1. API não responde**
- Verifica `NEXT_PUBLIC_WORDPRESS_API_URL`
- Testa endpoint diretamente no browser
- Confirma CORS configurado no WordPress

**2. Dados não aparecem**
- Verifica se posts estão publicados (`status: 'publish'`)
- Confirma permissões da API REST
- Checa campos customizados (ACF) configurados

**3. Imagens não carregam**
- Verifica URLs das imagens
- Confirma tamanhos de imagem configurados
- Testa CDN se configurado

### Debug Mode

```javascript
// Força uso de dados mock
localStorage.setItem('commarilia-debug-mock', 'true');

// Limpa cache
contentService.clearCache();

// Logs detalhados
localStorage.setItem('commarilia-debug-verbose', 'true');
```

## WPGraphQL vs REST API

### Vantagens do GraphQL:
- **Queries específicas**: Busca apenas os dados necessários
- **Menos requisições**: Uma query pode buscar posts, autor, categorias e mídia
- **Tipagem forte**: Schema bem definido
- **Performance**: Menos dados transferidos
- **Flexibilidade**: Consultas complexas em uma requisição

### Quando usar REST API:
- WordPress sem WPGraphQL plugin
- Integração legacy
- Simplicidade para casos básicos

### Recomendação:
Use **WPGraphQL** para novos projetos e **REST API** para compatibilidade com sistemas existentes.

## Setup WPGraphQL no WordPress

### 1. Instalar Plugins:
```bash
# Via WP-CLI
wp plugin install wp-graphql --activate
wp plugin install wp-graphql-acf --activate
```

### 2. Configurar Endpoint:
O endpoint GraphQL ficará disponível em: `https://commarilia.com/graphql`

### 3. Testar GraphQL:
```graphql
query GetPosts {
  posts(first: 5) {
    nodes {
      id
      title
      excerpt
      featuredImage {
        node {
          sourceUrl
        }
      }
    }
  }
}
```

### 4. Configurar ACF para GraphQL:
No painel do WordPress:
1. Vá para **Custom Fields > Field Groups**
2. Edite cada grupo de campos
3. Marque **"Show in GraphQL"**
4. Defina **"GraphQL Field Name"**

## Exemplo de Queries GraphQL

### Posts com todas as informações:
```graphql
query GetPosts($first: Int = 10) {
  posts(first: $first, where: { status: PUBLISH }) {
    nodes {
      id
      databaseId
      title
      content
      excerpt
      slug
      date
      
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
      
      author {
        node {
          name
          avatar {
            url
          }
        }
      }
      
      categories {
        nodes {
          name
          slug
          categoryFields {
            color
          }
        }
      }
      
      postFields {
        subtitle
        readingTime
        priority
        storyScreens {
          type
          content
          image {
            sourceUrl
          }
          quote
          author
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

### Post individual:
```graphql
query GetPost($id: ID!) {
  post(id: $id, idType: DATABASE_ID) {
    id
    title
    content
    postFields {
      subtitle
      storyScreens {
        type
        content
        image {
          sourceUrl
        }
      }
    }
  }
}
```

## Migração REST → GraphQL

### Fase 1: Preparação (Concluída)
- ✅ Implementação GraphQL completa
- ✅ Hooks GraphQL criados
- ✅ Compatibilidade REST mantida
- ✅ Sistema híbrido funcionando

### Fase 2: WordPress Setup
- ⏳ Instalar WPGraphQL plugins
- ⏳ Configurar ACF para GraphQL
- ⏳ Testar queries GraphQL
- ⏳ Migrar campos customizados

### Fase 3: Transição
- ⏳ Configurar `NEXT_PUBLIC_API_TYPE=graphql`
- ⏳ Testar todas as funcionalidades
- ⏳ Monitorar performance
- ⏳ Fallback para REST se necessário

### Fase 4: Otimização
- ⏳ Query optimization
- ⏳ GraphQL caching
- ⏳ Persisted queries
- ⏳ Performance monitoring

## Próximos Passos

### Para usar GraphQL (Recomendado):
1. **Instale WPGraphQL** no WordPress
2. **Configure ACF** para GraphQL
3. **Defina `NEXT_PUBLIC_API_TYPE=graphql`**
4. **Teste integração** completa

### Para usar REST API:
1. **Configure WordPress** com campos customizados
2. **Defina `NEXT_PUBLIC_API_TYPE=rest`**
3. **Teste integração** com REST API

### Configuração Híbrida:
O sistema suporta ambos simultaneamente, permitindo migração gradual conforme necessário.

A integração WPGraphQL está completa e pronta para uso imediato!