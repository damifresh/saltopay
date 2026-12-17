// SPDX-License-Identifier: BUSL-1.1
pragma solidity ^0.8.24;

import {console2, Script} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";

interface IPoolVault {
    function getVettedAsset(address asset) external view returns (string memory);
    function deposit(address asset, uint256 amount) external;
    function extractClaimed(address asset, uint256 amount, address to) external;
}

interface IEntrypoint {
    struct Allowance { uint256 amount; uint16 assetId; }
    struct AssetConfig { bool enabled; uint256 minAmount; uint16 vettingFeeBPS; uint256 maxRelayFee; }
    function setAssetConfiguration(address _asset, AssetConfig calldata _config) external;
    function getRecycledAllowance(address asset, address holder, address spender) external view returns (Allowance memory);
    function getAllowedAllowance(address asset, address holder, address spender, uint256 amount) external view returns (uint256);
}

/// A minimal mintable ERC-20 used as the "USDT" stand-in in the local demo.
contract MockUSDT is ERC20 {
    constructor() ERC20("USDT", "USDT") {}
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/// A private-payroll "proof of payment" receipt, minted off-chain by the payer
/// after a PPv2 transfer. Each token is a single transfer's proof bundle, encoded
/// as the token URI so a wallet or auditor can view it. No on-chain record of the
/// transfer itself — only the receipt's mint and the off-chain data the payer signed.
contract PayrollProofReceipts is ERC721 {
    uint256 private _nextId;
    address public immutable deployer;

    constructor() ERC721("SaltoPay Payroll Proof", "SALTO") {
        deployer = msg.sender;
    }
    mapping(uint256 => string) private _uris;

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        return string.concat("data:application/json;base64,", _uris[tokenId]);
    }

    function mint(address to, string calldata paymentDigest) external {
        _nextId += 1;
        _safeMint(to, _nextId);
        _uris[_nextId] = paymentDigest;
    }
}

contract DeploySaltoPayUSDT is Script {
    function run() external {
        MockUSDT usdt = new MockUSDT();
        PayrollProofReceipts receipts = new PayrollProofReceipts();

        address entry = vm.envAddress("ENTRYPOINT_ADDRESS");
        IEntrypoint entrypoint = IEntrypoint(entry);

        // Enable USDT as a deposit asset
        // vettingFeeBPS=0 → no fee taken on deposit (demo clarity)
        // maxRelayFee = max → allow relayer-driven ops at any fee (demo)
        entrypoint.setAssetConfiguration(
            address(usdt),
            IEntrypoint.AssetConfig({enabled: true, minAmount: 1, vettingFeeBPS: 0, maxRelayFee: type(uint256).max})
        );

        uint256 startBlock = block.number;

        console2.log("USDT_TOKEN_ADDRESS");
        console2.log(address(usdt));
        console2.log("PROOF_RECEIPT_TOKEN_ADDRESS");
        console2.log(address(receipts));
        console2.log("SET_ASSET_BLOCK");
        console2.log(block.number);
    }
}