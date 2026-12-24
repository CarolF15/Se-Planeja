
BEGIN;

-- 1. Adiciona as colunas necessárias.
ALTER TABLE public.atividades
    ADD COLUMN IF NOT EXISTS usuario_id INTEGER,
    ADD COLUMN IF NOT EXISTS chave_idempotencia VARCHAR(128);

-- 2. Cria a chave estrangeira, caso ainda não exista.
DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_catalog.pg_constraint
        WHERE conrelid = 'public.atividades'::regclass
          AND conname = 'atividades_usuario_id_fkey'
          AND contype = 'f'
          AND confrelid = 'public.usuarios'::regclass
    ) THEN
        ALTER TABLE public.atividades
            ADD CONSTRAINT atividades_usuario_id_fkey
            FOREIGN KEY (usuario_id)
            REFERENCES public.usuarios (id);
    END IF;
END;
$migration$;

-- 3. Preenche o usuario_id das atividades que já existem.
-- Usa o proprietário da matéria à qual cada atividade pertence.
UPDATE public.atividades
SET usuario_id = public.materias.usuario_id
FROM public.materias
WHERE public.atividades.materia_id = public.materias.id
  AND public.atividades.usuario_id IS NULL;

-- 4. Cria o índice único para impedir duplicidade de chaves
-- de idempotência para o mesmo usuário.
DO $migration$
DECLARE
    usuario_id_attnum SMALLINT;
    chave_idempotencia_attnum SMALLINT;
BEGIN
    SELECT attnum
    INTO usuario_id_attnum
    FROM pg_catalog.pg_attribute
    WHERE attrelid = 'public.atividades'::regclass
      AND attname = 'usuario_id'
      AND NOT attisdropped;

    SELECT attnum
    INTO chave_idempotencia_attnum
    FROM pg_catalog.pg_attribute
    WHERE attrelid = 'public.atividades'::regclass
      AND attname = 'chave_idempotencia'
      AND NOT attisdropped;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_catalog.pg_index
        WHERE indrelid = 'public.atividades'::regclass
          AND indisunique
          AND indisvalid
          AND indisready
          AND indpred IS NULL
          AND indexprs IS NULL
          AND indnatts = 2
          AND indkey[0] = usuario_id_attnum
          AND indkey[1] = chave_idempotencia_attnum
    ) THEN
        CREATE UNIQUE INDEX atividades_usuario_id_chave_idempotencia_uidx
            ON public.atividades (usuario_id, chave_idempotencia);
    END IF;
END;
$migration$;

COMMIT;
