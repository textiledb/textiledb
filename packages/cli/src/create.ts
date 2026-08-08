import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function toKebab(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function createProject(
  name: string,
  targetDir?: string,
): Promise<string> {
  const dirName = toKebab(name) || 'hello-garment';
  const dest = path.resolve(targetDir ?? path.join(process.cwd(), dirName));
  const templateDir = path.resolve(
    __dirname,
    '../../../templates/hello-garment',
  );

  await mkdir(dest, { recursive: true });
  await cp(templateDir, dest, {
    recursive: true,
    filter: (src) => !src.includes('node_modules') && !src.includes('/out/'),
  });

  const pkgPath = path.join(dest, 'package.json');
  const pkg = JSON.parse(await readFile(pkgPath, 'utf8')) as {
    name: string;
  };
  pkg.name = dirName;
  await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  return dest;
}
