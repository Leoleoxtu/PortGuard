use rand::{Rng, SeedableRng};
use rand_chacha::ChaCha20Rng;
use sha2::{Sha256, Digest};

pub fn generate_port(seed: String, min: u16, max: u16) -> u16 {
    // Hash the seed string to get 32 bytes for ChaCha20Rng
    let mut hasher = Sha256::new();
    hasher.update(seed.as_bytes());
    let result = hasher.finalize();
    
    let mut rng_seed = [0u8; 32];
    rng_seed.copy_from_slice(&result);

    let mut rng = ChaCha20Rng::from_seed(rng_seed);
    
    // Range provided by caller
    rng.gen_range(min..=max)
}
