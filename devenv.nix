{ pkgs, lib, config, inputs, ... }:

{
  claude.code.enable = true;
  languages.javascript.enable = true;
  languages.javascript.bun.enable = true;
}
