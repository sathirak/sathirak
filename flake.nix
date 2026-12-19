{
  description = "Sathira's Grotto — statically exported Next.js blog (dev shell + reproducible static build)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs =
    { self, nixpkgs }:
    let
      supportedSystems = [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ];

      forAllSystems =
        fn:
        nixpkgs.lib.genAttrs supportedSystems (
          system: fn nixpkgs.legacyPackages.${system}
        );

      # Everything below is per-system.
      perSystem =
        pkgs:
        let
          lib = nixpkgs.lib;

          src = lib.cleanSourceWith {
            src = ./.;
            filter =
              path: type:
              let
                base = baseNameOf (toString path);
              in
              !(
                # VCS + local tooling artefacts
                base == ".git"
                || base == "result"
                || base == "node_modules"
                || base == ".next"
                || base == "docs"
                || base == ".direnv"
                || base == ".env"
              );
          };

          # All npm dependencies, fetched once and reused by every build.
          pnpmDeps = pkgs.fetchPnpmDeps {
            pname = "grotto";
            version = "1.0.0";
            inherit src;
            pnpm = pkgs.pnpm_10;
            fetcherVersion = 5;
            hash = "sha256-FmGQ1IhKSxZUD9IjzmXP3dNPxj0gMwGtnSP3vBcwQ1E=";
          };

          # `next/font/google` downloads the font CSS and binaries from Google
          # at build time, which the Nix sandbox cannot do. Both are fetched
          # up-front (fixed-output derivation) and injected into the build
          # through NEXT_FONT_GOOGLE_MOCKED_RESPONSES.
          googleFonts = pkgs.runCommand "grotto-google-fonts" {
            nativeBuildInputs = [ pkgs.curl pkgs.cacert ];
            SSL_CERT_FILE = "${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt";
            outputHashAlgo = "sha256";
            outputHashMode = "recursive";
            outputHash = "sha256-dTOr1u+9kvsRULSbryxBiBrWa0pWkgcwbYNbqfNb8as=";
          } ''
            bash ${./nix/fetch-google-fonts.sh}
          '';

          fontMocks = pkgs.runCommand "grotto-font-mocks" {
            nativeBuildInputs = [ pkgs.nodejs_24 ];
          } ''
            mkdir -p "$out"
            node ${./nix/make-font-mocks.js} ${googleFonts} "$out/mocks.js"
          '';

          grotto = pkgs.stdenvNoCC.mkDerivation {
            pname = "grotto";
            version = "1.0.0";

            inherit src;

            nativeBuildInputs = [
              pkgs.nodejs_24
              pkgs.pnpm_10
              pkgs.pnpmConfigHook
            ];

            inherit pnpmDeps;

            # The repo pins `packageManager: pnpm@10.11.0`; keep using the
            # pnpm from nixpkgs instead of downloading one at build time.
            env.npm_config_manage_package_manager_versions = "false";

            # Serve the pre-fetched Google Fonts instead of downloading them.
            env.NEXT_FONT_GOOGLE_MOCKED_RESPONSES = "${fontMocks}/mocks.js";

            # `pnpmConfigHook` (a setup hook) runs during the configure phase:
            # it unpacks the pre-fetched pnpm store and runs an offline
            # `pnpm install --frozen-lockfile` into the source tree.
            configurePhase = ''
              runHook preConfigure
              runHook postConfigure
            '';

            buildPhase = ''
              runHook preBuild
              # Turbopack's font fetcher ignores NEXT_FONT_GOOGLE_MOCKED_RESPONSES,
              # so the hermetic build (fonts pre-fetched, no network) has to use
              # the webpack builder. Local `pnpm build` still uses Turbopack.
              pnpm exec next build --webpack
              runHook postBuild
            '';

            installPhase = ''
              runHook preInstall

              mkdir -p $out/share/grotto
              cp -r docs/. $out/share/grotto/

              # Static file server for `nix run .`; `nix run . -- --creator`
              # additionally enables the local article editor, which writes
              # into the checkout the command is run from.
              mkdir -p $out/bin $out/lib
              cp ${./server.mjs} $out/lib/server.mjs
              cat > $out/bin/serve-grotto <<EOF
              #!/usr/bin/env bash
              set -euo pipefail
              export GROTTO_SITE_DIR="$out/share/grotto"
              exec ${pkgs.nodejs_24}/bin/node "$out/lib/server.mjs" "\$@"
              EOF
              chmod +x $out/bin/serve-grotto

              runHook postInstall
            '';

            passthru = { inherit pnpmDeps; };

            meta = {
              description = "Sathira's Grotto — statically exported Next.js blog";
              homepage = "https://sathirak.com";
              license = lib.licenses.mit;
              platforms = supportedSystems;
              mainProgram = "serve-grotto";
            };
          };

          # `nix fmt` runs the Biome version pinned by this repo (1.9.4) —
          # nixpkgs ships 2.x, which cannot read this repo's biome.json.
          biome = pkgs.stdenvNoCC.mkDerivation {
            pname = "grotto-biome";
            version = "1.9.4";

            inherit src;

            nativeBuildInputs = [
              pkgs.nodejs_24
              pkgs.pnpm_10
              pkgs.pnpmConfigHook
            ];

            inherit pnpmDeps;

            env.npm_config_manage_package_manager_versions = "false";

            dontBuild = true;

            installPhase = ''
              runHook preInstall

              mkdir -p $out/bin $out/lib
              cp -a node_modules $out/lib/node_modules

              # The pnpm store strips the executable bit from package
              # binaries — restore it for the Biome CLI.
              find "$out/lib/node_modules/.pnpm" -path "*@biomejs/cli-*/biome" -type f \
                -exec chmod +x {} +

              # Same behaviour as the repo's `pnpm format` script
              # (`biome format --write ./`).
              cat > $out/bin/biome <<EOF
              #!/usr/bin/env bash
              set -euo pipefail
              exec ${pkgs.nodejs_24}/bin/node "$out/lib/node_modules/@biomejs/biome/bin/biome" format --write "\$@"
              EOF
              chmod +x $out/bin/biome

              runHook postInstall
            '';

            meta = {
              description = "Biome (the version pinned by grotto) for `nix fmt`";
              platforms = supportedSystems;
              mainProgram = "biome";
            };
          };
        in
        {
          inherit grotto biome pnpmDeps;

          packages = {
            inherit grotto;
            default = grotto;
          };
        };
    in
    {
      ###########################################################################
      # Development shell
      #
      #   nix develop
      #   pnpm install
      #   pnpm dev          # http://localhost:4000
      ###########################################################################
      devShells = forAllSystems (
        pkgs: {
          default = pkgs.mkShell {
            name = "grotto-dev";

            packages = with pkgs; [
              nodejs_24
              pnpm_10
              git
              jq
              watchman
            ];

            env = {
              # package.json pins `packageManager: pnpm@10.11.0`. Use the pnpm
              # from nixpkgs instead of letting pnpm download its own copy.
              npm_config_manage_package_manager_versions = "false";
              # No NODE_ENV here: Next.js sets it for `next dev`/`next build`
              # itself, and Next 16 refuses to build with NODE_ENV=development.
              PORT = "4000";
            };

            shellHook = ''
              echo "Sathira's Grotto dev shell"
              echo "  node    $(node --version)"
              echo "  pnpm    $(pnpm --version)"
              echo ""
              echo "  pnpm install    # first time only"
              echo "  pnpm dev        # http://localhost:4000"
              echo ""
            '';
          };
        }
      );

      ###########################################################################
      # Reproducible static build (`next build` -> docs/)
      #
      #   nix build .#grotto
      #   nix run .        # serve the built site on http://localhost:4000
      ###########################################################################
      packages = forAllSystems (
        pkgs:
        let
          flake = perSystem pkgs;
        in
        {
          grotto = flake.grotto;
          biome = flake.biome;
          default = flake.grotto;
        }
      );

      apps = forAllSystems (
        pkgs: {
          default = {
            type = "app";
            program = "${self.packages.${pkgs.stdenv.hostPlatform.system}.grotto}/bin/serve-grotto";
            meta.description = "Serve the statically built Sathira's Grotto site";
          };
        }
      );

      ###########################################################################
      # `nix fmt` -> biome (the formatter/linter this repo already uses)
      ###########################################################################
      formatter = forAllSystems (pkgs: (perSystem pkgs).biome);
    };
}
