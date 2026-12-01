# Gemini Security Guidelines

Please follow these strict security guidelines when working on this repository:

## 1. Package Reputability & Freshness Check
* **Reputed Packages Only**: Only install established, well-known, and trusted packages. Avoid installing experimental or "cool new" packages that lack community trust and proven history.
* **30-Day Freshness Check**: Do not install any package version that is less than 30 days old. Verify the release date on the package registry (e.g., PyPI, npm) before installing to avoid newly published malicious releases.

## 2. Virtual Environment
* **Dedicated Virtual Environment**: All Python packages must be installed within a dedicated virtual environment named `hp-venv`.
* **Creation**: Create the environment using:
  ```bash
  python3 -m venv hp-venv
  ```
* **Activation**: Always ensure `hp-venv` is active before performing any package installations or running workspace commands.

## 3. Supply Chain & Vulnerability Verification
* **Supply Chain Audits**: Before installing any package, double-check that it is not part of a typo-squatting or supply chain attack. Check the spelling of the package name and verify the repository/author.
* **Vulnerability Scans**: Check for known security vulnerabilities using tools like `safety` or by checking database advisories before adding a dependency.
