// Optional browser-only experiment. All imports and model assets are served on loopback.
type Tensor = { data: Float32Array; dims: number[] }
type Session = { inputNames: string[]; run(inputs: Record<string, Tensor>): Promise<Record<string, Tensor>> }
interface Runtime {
  env: { wasm: { numThreads: number } }
  InferenceSession: { create(url: string): Promise<Session> }
  Tensor: new (kind: 'int64', values: BigInt64Array, shape: number[]) => Tensor
}
interface Tokenizers {
  Tokenizer: new (json: unknown, config: unknown) => { encode(text: string): { ids: number[] } }
}

export async function encoder() {
  const load = (path: string) => import(/* @vite-ignore */ path)
  const ort: Runtime = await load('/ort.wasm.min.mjs')
  const { Tokenizer }: Tokenizers = await load('/tokenizers.min.mjs')
  ort.env.wasm.numThreads = 1
  const tokenizer = new Tokenizer(await (await fetch('/tokenizer.json')).json(),
    await (await fetch('/tokenizer_config.json')).json())
  const session = await ort.InferenceSession.create('/model_int8.onnx')
  return async (text: string) => {
    // Symmetric paraphrase retrieval. No padding when encoding one item.
    const { ids } = tokenizer.encode('query: ' + text)
    if (ids.length > 512 || ids[0] !== 0 || ids.at(-1) !== 2) throw Error('Unexpected tokenization')
    const inputs: Record<string, Tensor> = {}
    for (const name of session.inputNames) {
      if (!['input_ids', 'attention_mask', 'token_type_ids'].includes(name)) throw Error('Unknown model input')
      const values = name === 'input_ids' ? BigInt64Array.from(ids, BigInt)
        : new BigInt64Array(ids.length).fill(name === 'attention_mask' ? 1n : 0n)
      inputs[name] = new ort.Tensor('int64', values, [1, ids.length])
    }
    const output = (await session.run(inputs)).last_hidden_state
    if (output?.dims.join() !== [1, ids.length, 384].join()) throw Error('Unexpected model output')
    const vector = new Float32Array(384)
    for (const [i, value] of output.data.entries()) vector[i % 384] = vector[i % 384]! + value
    const norm = Math.hypot(...vector)
    if (!Number.isFinite(norm) || !norm) throw Error('Invalid embedding')
    return vector.map((value) => value / norm)
  }
}
