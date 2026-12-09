# out-of-office-line

A warm, funny one-line out-of-office auto-reply, written by a tiny deterministic program that writes the line to /output/entry.txt and prints it.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or later, standard library only. It writes the same bytes on every run.
