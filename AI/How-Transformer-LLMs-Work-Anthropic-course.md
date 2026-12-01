<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents** *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [How Transformer LLMs Work (Anthropic course)](#how-transformer-llms-work-anthropic-course)
  - [Introduction](#introduction)
  - [Understanding Language Models: Language as a Bag-of-Words](#understanding-language-models-language-as-a-bag-of-words)
  - [Understanding Language Models: (Word) Embeddings](#understanding-language-models-word-embeddings)
  - [Understanding Language Models: Encoding and Decoding Context with Attention](#understanding-language-models-encoding-and-decoding-context-with-attention)
  - [Understanding Language Models: Transformers](#understanding-language-models-transformers)
  - [Tokenizers](#tokenizers)
  - [Architectural Overview](#architectural-overview)
  - [The Transformer Block](#the-transformer-block)
  - [Self-Attention](#self-attention)
  - [Model Example](#model-example)
  - [Recent improvements](#recent-improvements)
  - [Mixture of Experts (MoE)](#mixture-of-experts-moe)
  - [Further readings](#further-readings)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# How Transformer LLMs Work (Anthropic course)

- <https://www.deeplearning.ai/short-courses/how-transformer-llms-work/>
  - 1 hour 34 minutes
  - 13 video lessons
- <https://learn.deeplearning.ai/courses/how-transformer-llms-work/>
- [Community](https://community.deeplearning.ai/c/short-course-q-a/how-transformer-llms-work/501)
- <!-- vale Dotfiles.Spelling = NO -->Jay Alammar and Maarten Grootendorst<!-- vale Dotfiles.Spelling = YES -->
  - O'Reilly book: "Hands-on Large Language Models"

## Introduction

- The transformer architecture revolutionized generative AI. In fact, the "GPT" in ChatGPT stands for "Generative
  Pre-Trained Transformer."
- Originally introduced in the groundbreaking 2017 paper **Attention Is All You Need**, by <!-- vale Dotfiles.Spelling = NO -->Ashish Vaswani<!-- vale Dotfiles.Spelling = YES --> and others,
  transformers were a highly scalable model for machine translation tasks. Variants of this architecture now power
  today’s LLMs such as those from OpenAI, Google, Meta, Cohere, and Anthropic.
- Original Transformer
  - Encoder
    - Input text
  - Decoder
    - Output text
- Encoder model
  - Input text --> Rich context-sensitive representation of the input
  - Basis for the BERT model
  - Great at numerically representing the text
- Decoder model
  - Input prompt
  - Generated text
  - Generative nature
  - Basis for the most popular LLMs from OpenAI, Anthropic, Cohere and Meta

## Understanding Language Models: Language as a Bag-of-Words

![recent history of language ai](How-Transformer-LLMs-Work-Anthropic-course/recent-history-of-language-ai.png)

- Tokenization: process of converting words into pieces
- Vocabulary: all unique words of tokens contained in a set of documents
  - vocabulary size: number of tokens
  - you can count how often a token appears
- Bag-of-Words:
  - numerical representation of a text, taking into account the appearance and absence of its tokens in a
    **Vocabulary**.
  - the order is important, it allows to compare texts.
  - the vector representation numbers typically do not have a direct meaning: vector embeddings.

![language as bag of words](How-Transformer-LLMs-Work-Anthropic-course/language-as-bag-of-words.png)

## Understanding Language Models: (Word) Embeddings

- **Bag-of-Words** does not consider the semantic nature of text
- **Word2Vec** could capture meaning of words in vector embeddings through neural networks

![vector embeddings](How-Transformer-LLMs-Work-Anthropic-course/vector-embeddings.png)

- Weights = parameters of the model
- Word2Vec **learning process**:
  - Using these neural networks, Word2Vec generates word embeddings by looking at which other words they tend to appear
    next to in a given sentence. You start by assigning every word in your vocabulary with a **vector embedding**, say,
    five values for each word, initialized with random values.
  - Then in every training step, you take pairs of words from training data, and the model attempts to predict whether
    or not they are likely to be neighbors in a sentence.
  - During this training process, Word2Vec learns the relationship between words and distills that information into the
    embedding.
  - If the two words tend to have the same neighbor, their embeddings will be closer to one another and vice versa.
  - The resulting embeddings capture the **meaning** of words.
- **Embeddings attempt to capture meaning by representing the properties of words/tokens**.
  - The **number of dimensions** is the number of values or properties that an embedding has (typically a fixed size,
    it can be large)
  - You can use these values to get a proxy of the meaning of these words.
  - In practice, you don't really know what those properties represent, they come from complex math calculations.
  - You can compare embeddings: how similar o dissimilar each embedding are depends on the training data.
![word embeddings](How-Transformer-LLMs-Work-Anthropic-course/word-embeddings.png)
![word embeddings 2](How-Transformer-LLMs-Work-Anthropic-course/word-embeddings-2.png)
![word embeddings 3](How-Transformer-LLMs-Work-Anthropic-course/word-embeddings-3.png)
- Embeddings come in different **types**
  - Word2Vec is a **Representation Model**: it attempts to represent the text as values.
- The model generates an embedding for each token.
- You can average the embeddings and get "word embeddings", "sentence embeddings", or "document embeddings".
![types of embeddings](How-Transformer-LLMs-Work-Anthropic-course/types-of-embeddings.png)

## Understanding Language Models: Encoding and Decoding Context with Attention

![encoding and decoding context](How-Transformer-LLMs-Work-Anthropic-course/encoding-and-decoding-context.png)

- Word2Vec creates static embeddings: it generates the same embedding for the word "bank" regardless of the context.
- **Recurrent Neural Networks (RNNs)** can model entire sequences.
  - RNN: Recurrent Neural Network
- Each step in this architecture is **autoregressive**:
  - the output from one pass becomes the input for the next one.
- Most models are autoregressive and **they generate a single token each time**
![autoregressive](How-Transformer-LLMs-Work-Anthropic-course/autoregressive.png)
- Word2Vec
  - Encoder (RNN): it represents language
    - It generates the context in the form of an embedding: one single **context embedding** representing the entire
      input.
  - Decoder (RNN): it generate language
  - Issue: the **context embedding** is for the whole sentence, problem if the sentence is too complex
![word2vec encoding and decoding context](How-Transformer-LLMs-Work-Anthropic-course/word2vec_encoding_and_decoding_context.png)
- **Attention** (2014) allows a model to focus on **parts** of the input that are relevant to on another.
  - Attention selectively determines which words are most important in a given sentence.
  - The attention Encoder does not pass a single "context embedding", but the hidden states of all input words. A
    stateful word is an internal vector from a hidden layer of an RNN that contains the information about the previous
    words.
  - The Decoder then uses the Attention mechanism to look at the entire sequence.
    - The result is better because now you look at the entire sequence using embedding **for each token** or words
      instead of the smaller and more limited context embedding.
      ![Attention](How-Transformer-LLMs-Work-Anthropic-course/Attention.png)

## Understanding Language Models: Transformers

- Two big models
  - **Representation Models**
    - Embedding models
  - **Generative Models**
- Paper "Attention is all you need" (2017)
  - <https://en.wikipedia.org/wiki/Attention_Is_All_You_Need>
  - [Paper in PDF](https://proceedings.neurips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf)
  <!-- vale off -->
  - "The name 'Transformer' was picked because Jakob Uszkoreit, one of the paper's authors, liked the sound of that
    word."
  - A key reason for why the architecture is preferred by most modern LLMs is the parallelizability of the architecture
    over its predecessors. This ensures that the operations necessary for training can be accelerated on a GPU allowing
    both faster training times and models of bigger sizes to be trained.
  - Since the Transformer model is not a seq2seq model and does not rely on the sequence of the text in order to perform
    encoding and decoding, the paper relied on the use of sine and cosine wave functions to encode the position of the
    token into the embedding.
  - For their 100M-parameter Transformer model, the authors increased the learning rate linearly for the first 4000
    (warmup) steps and decreased it proportionally to inverse square root of the current step number.
  <!-- vale on -->
- The Transformer architecture relies solely on **attention**, without the Recurrent Neural Network.
- You can train it in parallel, which speeds up calculation a lot.
- **Self-attention**
  <!-- vale off -->
  - Self-attention, sometimes called intra-attention is an attention mechanism relating different positions
of a single sequence in order to compute a representation of the sequence.
  <!-- vale on -->
  - E.g. attention only in the input sequence.
- The Transformer Decoder can take any already generated words and pass it to the masked self-attention.
  - The decoder generates intermediate embeddings and passes them to another attention network together with the embeddings of the
    encoder.
- It randomly initializes the embeddings
- The original Transformer serves well to translation tasks but not others like text classification.  
![transformers 1](How-Transformer-LLMs-Work-Anthropic-course/transformers-1.png)
![transformers 2](How-Transformer-LLMs-Work-Anthropic-course/transformers-2.png)
- In 2018, Google introduced a new architecture called **BERT (Bidirectional Encoder Representations from Transformers)**,
  usable for a wide variety of tasks.
  - **Encoder only** architecture, focused on representing language and generating contextual word embeddings.
  - The input contains an extra token: **CLS or "Classification Token"**, used as a representation for the entire
    input. ![BERT 1](How-Transformer-LLMs-Work-Anthropic-course/bert-1.png)
    ![BERT 2](How-Transformer-LLMs-Work-Anthropic-course/bert-2.png)
    ![training steps](How-Transformer-LLMs-Work-Anthropic-course/training-steps.png)
- **Generative models** use a different architecture.
  - Randomly initialized embeddings.
  - The input goes to the **Decoders only**, as generative models tend to only stack decoders.
  - One of the first implementations was GPT
![transformer models](How-Transformer-LLMs-Work-Anthropic-course/transformer-models.png)
- **Context Length**
  - Both models have it.
  - It includes both the input and the output
  ![context length](How-Transformer-LLMs-Work-Anthropic-course/context-length.png)
- Parameters
  - GPT-1 had 117 Million parameters
  - GPT-2 had 1.5 Billion parameters
  - GPT-3 had 175 Billion parameters
  - GPT-4 had 1.8 Trillion parameters
  - GPT-5 had 1.5 Trillion parameters (unconfirmed)
  - Claude 4 had 50-100 Billion parameters (unconfirmed)
  ![year of generative ai](How-Transformer-LLMs-Work-Anthropic-course/year-of-generative-ai.png)

## Tokenizers

- See [Jupyter Notebook with example](./How-Transformer-LLMs-Work-Anthropic-course/L2_tokenizers.ipynb)
  - Vocabulary length: 28.996
  - Tokenizers used in the example:
    - bert-base-cased
    - bert-base-uncased
    - Xenova/gpt-4
    - gpt2
    - google/flan-t5-small
    - bigcode/starcoder2-15b
    - microsoft/Phi-3-mini-4k-instruct
    - Qwen/Qwen2-VL-7B-Instruct
- Break down the text into smaller pieces
- Embeddings: turn tokens into numeric representations
  - Embeddings are static and created independently of every other token.
- These embeddings go to the Language Model, which converts them into **Contextualized Embeddings**  
  - Each token gets one contextualized embedding, but the model considers ALL other tokens to generate it.
- Tokens can be words or parts of a word. It's necessary because tokenizers have a limited number of tokens or
  **vocabulary**
- Each token has a fixed ID that represents the token and it's fed to the Language Model to generate the
  token embedding.
- The output of the Language Model is an output Token ID, which the tokenizer decodes into an actual token or word.
  ![tokenizers 1](How-Transformer-LLMs-Work-Anthropic-course/tokenizers-1.png)
- A helpful rule of thumb is that one token generally corresponds to ~4 characters of text for common English text. This
  translates to roughly ¾ of a word (so 100 tokens ~= 75 words). -`SEP`: separation token, it signifies the end of a
  sentence.
- **Trade-off**: the larger the vocabulary, the more embeddings the model needs to calculate.

## Architectural Overview

- The Transformer LLM generates tokens one by one
- The Transformer is compound of three major components:
  - Tokenizer
  - Stack of Transformer Blocks: this is the neural networks
  - Language Modelling Head (LM Head)
- The model has "Token embeddings" associated to these tokens.  
- What happens at the end is a kind of **scoring** or **token probability calculation**
- **Decoding strategy**
  - You choose one of the output tokens
  - You can choose the top scoring token but there are other options.
  - *Greedy decoding*: when temperature is 0, you always choose the top scoring token.
  - Other methods
    - Choose `top_p`
    - Add randomness (temperature > 0)
![architectural overview 1](How-Transformer-LLMs-Work-Anthropic-course/architectural-overview-1.png)
- Transformers process all their input tokens in parallel; that parallelization makes it time efficient.
- The number of tracks (parallel tokens flowing through the system) is the **context size** of the model
- Once we generate our first output token, now we feed that entire prompt with the token that we've generated into the
  transformer again. It's a **loop**.
- **KV caching**: during the previous loop, we cache the calculation for those tokens before the next one to calculate.
- **Time to first token**: how long the model takes to process the input sequence to generate the first token.
  - The process to generate the next one is slightly different (with the previous caching mentioned)
![architectural overview 2](How-Transformer-LLMs-Work-Anthropic-course/architectural-overview-2.png)

## The Transformer Block

- We have associated embedding vectors for each token.
- We try to predict what the next word is.
- Each Transformer Block has two components:
  - **Self-Attention**
    - it allows to attend to previous tokens and incorporates the context of the token that it's looking at
    - this is an NLP task called **coreference resolution**
    - It does two things:
      - Relevance scoring
      - Combining information
  - **Feed Forward Neural Network (FFNN)**
    - storage of information and statistics of the next word that comes in after the input token
    - kind of "high level intuition"
    - what it most frequently appears as next word
![transformer block 1](How-Transformer-LLMs-Work-Anthropic-course/transformer-block-1.png)

![feed forward neural network intuition](How-Transformer-LLMs-Work-Anthropic-course/feed-forward-neural-network-intuition.png)

## Self-Attention

- Specific course: "Attention in Transformers: Concepts and Code in PyTorch"
- The final goal of the **relevance scoring** is getting relevance of each previous token for estimating the next one.
![self attention 1](How-Transformer-LLMs-Work-Anthropic-course/self-attention-1.png)
![self attention 2](How-Transformer-LLMs-Work-Anthropic-course/self-attention-2.png)
- [Ring Attention Explained](https://coconut-mode.com/posts/ring-attention)
- Second step: **Combining information** from the relevant tokens
  - it uses the values vectors associated with each of these tokens
![self attention 3](How-Transformer-LLMs-Work-Anthropic-course/self-attention-3.png)
- The same operation happens **in parallel** across attention heads.
  - Each Attention Head has its own set of queries, values, weight matrices, etc.
- We first split the information into heads
![self attention 4](How-Transformer-LLMs-Work-Anthropic-course/self-attention-4.png)
- Improvements in Self-Attention
  - Shared keys and values matrix, instead of having each Attention head its own. It's a kind of compression, it will be
    faster.
  - Even more efficient: **group query attention** or **multi-query attention**
![self attention 5](How-Transformer-LLMs-Work-Anthropic-course/self-attention-5.png)
- **Sparse attention**
  - Full attention vs Sparse attention
  - Since "total attention" is too expensive, we get sparse attention: local attention boosts performance by only paying
    attention to a small number of previous positions/tokens. E.g. only the last 4 tokens.
  - Global autoregressive self-attention vs Local autoregressive self-attention.
  - Paper [Generating long sequences with sparse transformers](https://arxiv.org/abs/1904.10509)
- [Ring Attention](https://coconut-mode.com/posts/ring-attention)
  - It enables enlarging the context
  - We can divide up attention calculation across the sequence dimension into chunks.
  - we can map the divided up attention calculation across GPUs and orchestrate the computation in a way that adds
    minimal overhead, by cleverly overlapping communication and computation.
- Paper "The Llama 3 Herd of Models" (November 2024)
  - <https://ai.meta.com/research/publications/the-llama-3-herd-of-models/>
  - <https://arxiv.org/abs/2407.21783>
![the llama 3 herd of models](How-Transformer-LLMs-Work-Anthropic-course/the-llama-3-herd-of-models.png)  

## Model Example

- Example using the Hugging Face Transformer library.
- In this lesson, you will reinforce your understanding of the transformer architecture by exploring the decoder-only
  model [`microsoft/Phi-3-mini-4k-instruct`](https://huggingface.co/microsoft/Phi-3-mini-4k-instruct).
  - The Phi-3-Mini-4K-Instruct is a 3.8B parameters, lightweight, state-of-the-art open model trained with the Phi-3
    datasets that includes both synthetic data and the filtered publicly available websites data with a focus on
    high-quality and reasoning dense properties.
  - The vocabulary size is 32064 tokens, and the size of the vector embedding for each token is 3072.
  - The model never sees the text, just numbers, the token ids.

## Recent improvements

- Original Transformers had both an Encoder and a Decoder. Most current ones have only a Decoder (no Encoder).
- Transformer decoder architecture from 2017:
![transformer decoders comparison](How-Transformer-LLMs-Work-Anthropic-course/transformer-decoders-comparison.png)
- Efficient organization of training data requires specific positional encoding properties.
- Static positional encoding:
![organization of training data](How-Transformer-LLMs-Work-Anthropic-course/organization-of-training-data.png)
- **Rotary embeddings** (RoPE) add positional information at the self-attention layer

## Mixture of Experts (MoE)

- It uses sub-modules to improve the quality of LLMs.
- In each layer you have a set of sub-neural networks, each one we call "an expert", and then a **router** in each layer
  that decides which expert should process this token or this vector (it creates probability scores).
  - The router is a FFNN itself, like the experts.
- [A Visual Guide to Mixture of Experts (MoE)](https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-mixture-of-experts)
![mixture of experts 1](How-Transformer-LLMs-Work-Anthropic-course/mixture-of-experts-1.png)
- Know that an “expert” is not specialized in a specific domain like “Psychology” or “Biology”. At most, it learns
  syntactic information on a word level instead:
  ![mixture of experts 2](How-Transformer-LLMs-Work-Anthropic-course/mixture-of-experts-2.png)
- More specifically, their expertise is in handling specific tokens in specific contexts.
![mixture of experts 3](How-Transformer-LLMs-Work-Anthropic-course/mixture-of-experts-3.png)
![mixture of experts 4](How-Transformer-LLMs-Work-Anthropic-course/mixture-of-experts-4.png)
![mixture of experts 5](How-Transformer-LLMs-Work-Anthropic-course/mixture-of-experts-5.png)
- An **FFNN** allows the model to use the contextual information created by the attention mechanism, transforming it
  further to capture more complex relationships in the data.
- Expert = FFNN
- The MoE replaces **the dense layers**
  - The FFNN in a traditional Transformer counts as a dense model since it activates all parameters (its weights and biases).
    It leaves nothing behind and uses everything to calculate the output.
    ![dense neural network](How-Transformer-LLMs-Work-Anthropic-course/dense-neural-network.png)
- Sparse Model = MoE layer
![MoE layer](How-Transformer-LLMs-Work-Anthropic-course/moe-layer.png)
![MoE layer 2](How-Transformer-LLMs-Work-Anthropic-course/moe-layer-2.png)
- The model loads all experts despite only using one of them
- Sparse parameters
![sparse parameters](How-Transformer-LLMs-Work-Anthropic-course/sparse-parameters.png)
- Active parameters: only those used
![active parameters](How-Transformer-LLMs-Work-Anthropic-course/active-parameters.png)
- Example: Mistral 8x7B
  - 8 experts, each with 7B parameters
  - The Attention mechanism holds the largest number of parameters
![example mistral model](How-Transformer-LLMs-Work-Anthropic-course/example-mistral-model.png)
![pros and cons MoE](How-Transformer-LLMs-Work-Anthropic-course/pros-and-cons-moe.png)

## Further readings

- [LLMs: Common terms explained, simply](https://newsletter.eng-leadership.com/p/llms-common-terms-explained-simply)
- <https://poloclub.github.io/transformer-explainer/> (Transformer visually explained)
