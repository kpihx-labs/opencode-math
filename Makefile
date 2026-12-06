.PHONY: all test check build publish sync-wasm

# Sovereign WASM core lives in kpihx-labs/latex-to-unicode. The checked-in
# wasm-pkg/ is the deployable artefact — never leave it as a local-only copy
# (a wasm-pkg/.gitignore of "*" caused PVE to ship a broken TUI plugin).
LATEX_TO_UNICODE ?= $(HOME)/Labs/KpihX-Labs/latex-to-unicode

all: check

sync-wasm:
	@test -d "$(LATEX_TO_UNICODE)/crates/wasm" || (echo "✗ missing $(LATEX_TO_UNICODE) — clone kpihx-labs/latex-to-unicode"; exit 1)
	command -v wasm-pack >/dev/null || (echo "✗ wasm-pack not installed"; exit 1)
	wasm-pack build "$(LATEX_TO_UNICODE)/crates/wasm" --target nodejs --out-dir "$(LATEX_TO_UNICODE)/pkg-node"
	rm -rf wasm-pkg
	mkdir -p wasm-pkg
	cp -a "$(LATEX_TO_UNICODE)/pkg-node/." wasm-pkg/
	# Never reintroduce a catch-all gitignore inside wasm-pkg (a lone "*" hid
	# every artefact from git and broke every non-workstation infra).
	rm -f wasm-pkg/.gitignore
	@test -f wasm-pkg/latex_to_unicode_wasm.js
	@echo "✅ wasm-pkg synced from latex-to-unicode pkg-node"

build:
	bun test

test:
	bun test

check: test
	@test -f wasm-pkg/latex_to_unicode_wasm.js || (echo "✗ wasm-pkg/latex_to_unicode_wasm.js missing — run make sync-wasm"; exit 1)
	@test -f wasm-pkg/latex_to_unicode_wasm_bg.wasm || (echo "✗ wasm missing"; exit 1)
	bun -e 'await import("./tui.js"); console.log("tui import OK")'

publish: check
	npm publish --access public
