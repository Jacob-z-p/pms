CREATE DATABASE IF NOT EXISTS `pms` DEFAULT CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS `pms`.`tag` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '标签 ID',
    `name` VARCHAR(64) NOT NULL COMMENT '标签名',
    `creator_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '创建者用户 ID，NULL 表示系统标签',
    `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父标签 ID，NULL 表示顶级标签',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_deleted` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '逻辑删除，0 有效，1 已删除',
    `active_parent_key` BIGINT UNSIGNED GENERATED ALWAYS AS (
        CASE WHEN `is_deleted` = 0 THEN COALESCE(`parent_id`, 0) END
    ) VIRTUAL INVISIBLE COMMENT '有效标签的去重范围，0 表示顶级',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_tag_active_sibling_name` (`active_parent_key`, `name`),
    KEY `idx_tag_parent_deleted_name` (`parent_id`, `is_deleted`, `name`),
    CONSTRAINT `fk_tag_parent` FOREIGN KEY (`parent_id`) REFERENCES `pms`.`tag` (`id`),
    CONSTRAINT `chk_tag_name` CHECK (
        CHAR_LENGTH(`name`) BETWEEN 1 AND 64
        AND CHAR_LENGTH(`name`) = CHAR_LENGTH(TRIM(`name`))
    ),
    CONSTRAINT `chk_tag_is_deleted` CHECK (`is_deleted` IN (0, 1))
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_as_ci
  COMMENT = '用于伙伴匹配的标签目录';
