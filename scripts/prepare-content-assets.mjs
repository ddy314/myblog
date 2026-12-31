import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "..");
const contentRoot =
  process.env.BLOG_CONTENT_DIR || resolve(repoRoot, "../myblog-content");
const postsRoot = resolve(contentRoot, "posts");
const outputRoot = resolve(repoRoot, ".generated/content-public");

const OPTIMIZED_FORMATS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

function collectFiles(directory) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filepath = join(directory, entry.name);
    return entry.isDirectory() ? collectFiles(filepath) : [filepath];
  });
}

async function writeAsset(sourcePath, outputPath) {
  mkdirSync(dirname(outputPath), { recursive: true });
  const extension = extname(sourcePath).toLowerCase();

  if (!OPTIMIZED_FORMATS.has(extension)) {
    copyFileSync(sourcePath, outputPath);
    if (extension === ".svg") {
      const { default: sharp } = await import("sharp");
      return sharp(sourcePath).metadata();
    }
    return;
  }

  const { default: sharp } = await import("sharp");
  let pipeline = sharp(sourcePath).rotate();

  if (extension === ".jpg" || extension === ".jpeg") {
    pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
  } else if (extension === ".png") {
    pipeline = pipeline.png({ compressionLevel: 9, adaptiveFiltering: true });
  } else if (extension === ".webp") {
    pipeline = pipeline.webp({ quality: 82, effort: 5 });
  } else if (extension === ".avif") {
    pipeline = pipeline.avif({ quality: 50, effort: 4 });
  }

  return pipeline.toFile(outputPath);
}

async function main() {
  if (!existsSync(postsRoot)) {
    throw new Error(
      `Content repository not found at ${contentRoot}. Set BLOG_CONTENT_DIR or clone myblog-content beside this repository.`,
    );
  }

  rmSync(outputRoot, { recursive: true, force: true });

  const assets = readdirSync(postsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const postRoot = join(postsRoot, entry.name);
      const files = collectFiles(join(postRoot, "files")).filter((path) =>
        [".pdf", ".pgn"].includes(extname(path).toLowerCase()),
      );
      return [...collectFiles(join(postRoot, "images")), ...files].map((sourcePath) => ({
        sourcePath,
        outputPath: join(outputRoot, "posts", entry.name, relative(postRoot, sourcePath)),
      }));
    });

  const dimensions = {};
  for (const asset of assets) {
    const info = await writeAsset(asset.sourcePath, asset.outputPath);
    if (info?.width && info?.height) {
      const key = "/" + relative(outputRoot, asset.outputPath).replaceAll("\\", "/");
      dimensions[key] = { width: info.width, height: info.height };
    }
  }
  mkdirSync(dirname(outputRoot), { recursive: true });
  writeFileSync(join(dirname(outputRoot), "image-sizes.json"), JSON.stringify(dimensions));

  console.log(
    `Prepared ${assets.length} content asset(s) from ${relative(repoRoot, contentRoot)}.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
