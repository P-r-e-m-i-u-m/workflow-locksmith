import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import fg from "fast-glob";
import yaml from "js-yaml";
export async function loadWorkflows(rootPath) {
    const cwd = resolve(rootPath);
    const files = await fg([".github/workflows/*.{yml,yaml}"], {
        cwd,
        absolute: true,
        onlyFiles: true
    });
    return files.map((file) => {
        const content = readFileSync(file, "utf8");
        return {
            path: file,
            content,
            data: yaml.load(content)
        };
    });
}
//# sourceMappingURL=scanner.js.map