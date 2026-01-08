mod scanner;
mod crypto;

use serde::{Deserialize, Serialize};
use std::io::{self, BufRead};

#[derive(Deserialize, Debug)]
#[serde(tag = "command", content = "payload")]
enum Request {
    #[serde(rename = "scan")]
    Scan { ports: Vec<u16> },
    #[serde(rename = "generate")]
    Generate { seed: String, min: u16, max: u16 },
}

#[derive(Serialize, Debug)]
struct Response<T> {
    status: String,
    data: T,
}

#[derive(Serialize, Debug)]
struct GenerateResult {
    port: u16,
}

#[tokio::main]
async fn main() {
    let stdin = io::stdin();
    for line in stdin.lock().lines() {
        if let Ok(input) = line {
            if input.trim().is_empty() {
                continue;
            }

            match serde_json::from_str::<Request>(&input) {
                Ok(req) => {
                    match req {
                        Request::Scan { ports } => {
                            let results = scanner::scan_ports(ports).await;
                            let resp = Response { status: "ok".to_string(), data: results };
                            println!("{}", serde_json::to_string(&resp).unwrap());
                        },
                        Request::Generate { seed, min, max } => {
                            let port = crypto::generate_port(seed, min, max);
                            let resp = Response { status: "ok".to_string(), data: GenerateResult { port } };
                            println!("{}", serde_json::to_string(&resp).unwrap());
                        }
                    }
                },
                Err(e) => {
                     let resp = Response { status: "error".to_string(), data: format!("Invalid request: {}", e) };
                     println!("{}", serde_json::to_string(&resp).unwrap());
                }
            }
        }
    }
}
