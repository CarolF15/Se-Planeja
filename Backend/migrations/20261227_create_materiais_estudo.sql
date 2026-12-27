BEGIN;

CREATE TABLE IF NOT EXISTS public.materiais_estudo (
    id BIGSERIAL PRIMARY KEY,
    atividade_id INTEGER NOT NULL UNIQUE
        REFERENCES public.atividades(id) ON DELETE CASCADE,
    usuario_id INTEGER NOT NULL
        REFERENCES public.usuarios(id) ON DELETE CASCADE,
    explicacao TEXT NOT NULL,
    objetivos JSONB NOT NULL DEFAULT '[]'::jsonb,
    exemplos JSONB NOT NULL DEFAULT '[]'::jsonb,
    resumo TEXT NOT NULL,
    referencias JSONB NOT NULL DEFAULT '[]'::jsonb,
    anotacoes TEXT NOT NULL DEFAULT '',
    gerado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT materiais_estudo_objetivos_array
        CHECK (jsonb_typeof(objetivos) = 'array'),
    CONSTRAINT materiais_estudo_exemplos_array
        CHECK (jsonb_typeof(exemplos) = 'array'),
    CONSTRAINT materiais_estudo_referencias_array
        CHECK (jsonb_typeof(referencias) = 'array')
);

CREATE INDEX IF NOT EXISTS materiais_estudo_usuario_id_idx
    ON public.materiais_estudo(usuario_id);

COMMIT;
